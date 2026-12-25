// Cloudflare Pages Function: /api/video/create-order
// Purpose: Securely initiates a Cashfree payment order for a premium video

interface Env {
  DB?: any;
  CASHFREE_APP_ID?: string;
  CASHFREE_SECRET_KEY?: string;
  CASHFREE_ENVIRONMENT?: string; // 'SANDBOX' or 'PRODUCTION'
  CONTACT_SESSION_SECRET?: string;
  CSP_SESSION_SECRET?: string;
  [key: string]: any;
}

async function getCashfreePaymentSnapshot(base: string, orderId: string, env: Env, expectedAmount: number, expectedCurrency: string) {
  const headers = { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID!, 'x-client-secret': env.CASHFREE_SECRET_KEY! };
  const orderResponse = await fetch(base + encodeURIComponent(orderId), { headers });
  const order = await orderResponse.json().catch(() => ({})) as any;
  if (!orderResponse.ok || String(order.order_id || '') !== orderId) throw new Error('Cashfree order verification unavailable');
  const amountMatches = Number.isFinite(Number(order.order_amount)) && Math.abs(Number(order.order_amount) - expectedAmount) <= 0.01;
  const currencyMatches = String(order.order_currency || '').toUpperCase() === expectedCurrency.toUpperCase() && expectedCurrency.toUpperCase() === 'INR';
  if (!amountMatches || !currencyMatches) return { order, attempts: [], successfulPayment: null, status: 'ORDER_DETAILS_MISMATCH' };
  const paymentsResponse = await fetch(base + encodeURIComponent(orderId) + '/payments', { headers });
  const payments = await paymentsResponse.json().catch(() => null) as any;
  if (!paymentsResponse.ok || !Array.isArray(payments)) throw new Error('Cashfree payment attempts could not be verified');
  const attempts = payments.filter((payment: any) => String(payment.order_id || orderId) === orderId).map((payment: any) => ({ cfPaymentId: payment.cf_payment_id ? String(payment.cf_payment_id) : null, status: String(payment.payment_status || 'UNKNOWN').toUpperCase(), paymentTime: payment.payment_time || null, amount: Number(payment.payment_amount ?? payment.order_amount ?? 0), currency: String(payment.payment_currency || payment.order_currency || 'INR').toUpperCase() }));
  const successfulPayment = attempts.find((payment: any) => payment.status === 'SUCCESS' && Math.abs(payment.amount - expectedAmount) <= 0.01 && payment.currency === 'INR') || null;
  if (String(order.order_status || '').toUpperCase() === 'PAID' && successfulPayment) return { order, attempts, successfulPayment, status: 'PAID_CONFIRMED' };
  if (String(order.order_status || '').toUpperCase() === 'PAID' || attempts.some((payment: any) => payment.status === 'SUCCESS')) return { order, attempts, successfulPayment, status: 'ORDER_DETAILS_MISMATCH' };
  if (attempts.some((payment: any) => payment.status === 'PENDING')) return { order, attempts, successfulPayment: null, status: 'PENDING' };
  const terminal = new Set(['FAILED', 'USER_DROPPED', 'VOID', 'CANCELLED']);
  if (attempts.length > 0 && attempts.every((payment: any) => terminal.has(payment.status))) return { order, attempts, successfulPayment: null, status: ['EXPIRED', 'TERMINATED'].includes(String(order.order_status || '').toUpperCase()) ? String(order.order_status).toUpperCase() : 'TERMINAL_ATTEMPTS_ACTIVE' };
  const orderStatus = String(order.order_status || 'UNKNOWN').toUpperCase();
  if (orderStatus === 'ACTIVE' && attempts.length === 0) return { order, attempts, successfulPayment: null, status: 'ACTIVE_NO_PAYMENT_ATTEMPTS' };
  return { order, attempts, successfulPayment: null, status: ['EXPIRED', 'TERMINATED'].includes(orderStatus) ? orderStatus : orderStatus === 'ACTIVE' ? 'ACTIVE' : 'UNKNOWN' };
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  };

  try {
    const body = await request.json().catch(() => ({}));

    // Video Learning Center purchases are guest-checkout enabled.
    // Customer identity is tied to the entered mobile number and Cashfree order,
    // not to a website/Gmail member session.
    const { videoId, customerPhone, customerEmail, customerName, declarationAccepted, termsAccepted, refundPolicyAccepted } = body as {
      videoId?: string;
      customerPhone?: string;
      customerEmail?: string;
      customerName?: string;
      declarationAccepted?: boolean;
      termsAccepted?: boolean;
      refundPolicyAccepted?: boolean;
    };

    if (!videoId || !customerPhone || !customerName?.trim() || declarationAccepted !== true || termsAccepted !== true || refundPolicyAccepted !== true) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Customer name, mobile number, video ID, learning declaration, Terms & Conditions acceptance and Refund Policy acceptance are required.',
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Format and sanitize phone number (10 digits standard Indian mobile)
    const sanitizedPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (sanitizedPhone.length !== 10) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Please enter a valid 10-digit mobile number.',
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Do not create a payable order unless D1 can persist it and Cashfree credentials exist.
    if (!env.DB) {
      return new Response(JSON.stringify({ success: false, error: 'Secure checkout is temporarily unavailable. Please try again later.' }), { status: 503, headers: corsHeaders });
    }
    if (!env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || env.CASHFREE_APP_ID.includes('YOUR_')) {
      return new Response(JSON.stringify({ success: false, error: 'Cashfree checkout is not configured on the server.' }), { status: 503, headers: corsHeaders });
    }

    // Check if customer already has unrevoked access in D1
    try {
      const existingAccess = await env.DB.prepare(
        `SELECT id, order_id FROM customer_video_access WHERE substr(replace(replace(replace(replace(replace(customer_phone, '+', ''), ' ', ''), '-', ''), '(', ''), ')', ''), -10) = ? AND video_id = ? AND is_revoked = 0`
      ).bind(sanitizedPhone, videoId).first();

      if (existingAccess) {
        return new Response(
          JSON.stringify({
            success: false,
            alreadyPurchased: true,
            orderId: existingAccess.order_id || null,
            error: 'This mobile number already has an active purchase for this video. No new payment was created. Use Already Purchased? Restore with your Cashfree order reference and registered mobile number.',
          }),
          { status: 409, headers: corsHeaders }
        );
      }

      // Also block a second charge if Cashfree marked an earlier order PAID
      // but the entitlement write was interrupted. The order reference can restore it.
      const paidOrder = await env.DB.prepare(
        `SELECT order_id FROM payment_orders WHERE substr(replace(replace(replace(replace(replace(customer_phone, '+', ''), ' ', ''), '-', ''), '(', ''), ')', ''), -10) = ? AND video_id = ? AND order_status = 'PAID' ORDER BY updated_at DESC LIMIT 1`
      ).bind(sanitizedPhone, videoId).first();

      if (paidOrder?.order_id) {
        return new Response(
          JSON.stringify({
            success: false,
            alreadyPurchased: true,
            orderId: paidOrder.order_id,
            error: 'A paid order already exists for this mobile number and video. No new payment was created. Restore access using the saved Cashfree order reference.',
          }),
          { status: 409, headers: corsHeaders }
        );
      }

      // Server-side duplicate-charge gate: re-check EVERY prior order for this phone/video
      // with Cashfree. Never trust a stale D1 status or a frontend-only preflight.
      const previousOrders = await env.DB.prepare(
        `SELECT order_id, customer_name, order_amount, order_currency FROM payment_orders WHERE substr(replace(replace(replace(replace(replace(customer_phone, '+', ''), ' ', ''), '-', ''), '(', ''), ')', ''), -10) = ? AND video_id = ? ORDER BY created_at DESC`
      ).bind(sanitizedPhone, videoId).all();
      const cashfreeBase = env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
        ? 'https://api.cashfree.com/pg/orders/'
        : 'https://sandbox.cashfree.com/pg/orders/';
      const enteredName = String(customerName || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN');

      for (const previous of (previousOrders?.results || [])) {
        const previousOrderId = String(previous.order_id || '');
        if (!previousOrderId) {
          return new Response(JSON.stringify({ success: false, alreadyPurchased: true, error: 'A previous payment record could not be identified. Please contact support; no new payment was created.' }), { status: 409, headers: corsHeaders });
        }
        const storedName = String(previous.customer_name || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN');
        if (!storedName || storedName !== enteredName) {
          return new Response(JSON.stringify({ success: false, alreadyPurchased: true, orderId: previousOrderId, error: 'A previous payment attempt exists for this mobile number. Enter the same customer name used for that payment and review payment recovery before starting another payment.' }), { status: 409, headers: corsHeaders });
        }

        let snapshot: any;
        try { snapshot = await getCashfreePaymentSnapshot(cashfreeBase, previousOrderId, env, Number(previous.order_amount), String(previous.order_currency || 'INR')); }
        catch { return new Response(JSON.stringify({ success: false, alreadyPurchased: true, orderId: previousOrderId, error: 'A previous order or its payment attempts could not be verified with Cashfree. No new payment was created.' }), { status: 409, headers: corsHeaders }); }
        if (snapshot.status === 'ORDER_DETAILS_MISMATCH') return new Response(JSON.stringify({ success: false, alreadyPurchased: true, orderId: previousOrderId, error: 'A previous payment record does not match Cashfree order/payment details. No new payment was created.' }), { status: 409, headers: corsHeaders });
        if (snapshot.status === 'PAID_CONFIRMED') return new Response(JSON.stringify({ success: false, alreadyPurchased: true, orderId: previousOrderId, error: 'Cashfree confirms a previous successful payment. Restore that payment before making another purchase. No new payment was created.' }), { status: 409, headers: corsHeaders });
        if (['TERMINAL_ATTEMPTS_ACTIVE', 'ACTIVE_NO_PAYMENT_ATTEMPTS'].includes(snapshot.status)) {
          // Cashfree can acknowledge termination asynchronously. Never create another
          // payable order until a follow-up GET confirms the exact order is TERMINATED.
          try {
            const cashfreeHeaders = { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID!, 'x-client-secret': env.CASHFREE_SECRET_KEY! };
            const terminateResponse = await fetch(cashfreeBase + encodeURIComponent(previousOrderId), {
              method: 'PATCH',
              headers: { ...cashfreeHeaders, 'Content-Type': 'application/json' },
              body: JSON.stringify({ order_status: 'TERMINATE' }),
            });
            const terminateData = await terminateResponse.json().catch(() => ({})) as any;
            if (!terminateResponse.ok) throw new Error('Cashfree termination request failed');
            if (terminateData.order_id && String(terminateData.order_id) !== previousOrderId) throw new Error('Cashfree returned a different order reference');

            let finalOrderStatus = String(terminateData.order_status || '').toUpperCase();
            // TERMINATION_REQUESTED is not final. Poll for at most ~6 seconds.
            for (let poll = 0; poll < 7 && finalOrderStatus !== 'TERMINATED'; poll++) {
              if (finalOrderStatus === 'PAID') throw new Error('PAID_ORDER_RESTORE_REQUIRED');
              if (poll > 0 || finalOrderStatus === 'TERMINATION_REQUESTED' || !finalOrderStatus) {
                if (poll > 0) await new Promise(resolve => setTimeout(resolve, 1000));
                const confirmResponse = await fetch(cashfreeBase + encodeURIComponent(previousOrderId), { headers: cashfreeHeaders });
                const confirmed = await confirmResponse.json().catch(() => ({})) as any;
                if (!confirmResponse.ok || String(confirmed.order_id || '') !== previousOrderId) throw new Error('Cashfree order status could not be confirmed');
                finalOrderStatus = String(confirmed.order_status || '').toUpperCase();
              }
              if (finalOrderStatus === 'PAID') throw new Error('PAID_ORDER_RESTORE_REQUIRED');
              if (!['TERMINATED', 'TERMINATION_REQUESTED', 'ACTIVE', ''].includes(finalOrderStatus)) throw new Error('Cashfree returned an unrecognized order status');
              if (finalOrderStatus === 'ACTIVE' && poll === 0) {
                // Give Cashfree a bounded opportunity to process the request.
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            if (finalOrderStatus !== 'TERMINATED') throw new Error('Cashfree termination is not final yet');
            await env.DB.prepare("UPDATE payment_orders SET order_status = 'TERMINATED', updated_at = CURRENT_TIMESTAMP WHERE order_id = ?").bind(previousOrderId).run();
          } catch (terminationError: any) {
            const paidOrder = String(terminationError?.message || '') === 'PAID_ORDER_RESTORE_REQUIRED';
            return new Response(JSON.stringify({
              success: false,
              alreadyPurchased: true,
              orderId: previousOrderId,
              error: paidOrder
                ? 'Cashfree reports this earlier order as PAID. Do not pay again; use Already Purchased? Restore to recover access.'
                : 'A previous payment attempt was dropped, but Cashfree has not yet confirmed that its old order is fully closed. No new payment was created. Please wait briefly and try Restore/check again, or contact support.',
            }), { status: 409, headers: corsHeaders });
          }
        } else if (!['EXPIRED', 'TERMINATED'].includes(snapshot.status)) {
          return new Response(JSON.stringify({ success: false, alreadyPurchased: true, orderId: previousOrderId, error: 'A previous order is still active, pending, or has an unrecognized payment status. No new payment was created.' }), { status: 409, headers: corsHeaders });
        }
      }
    } catch (dbErr) {
      console.error('D1 entitlement lookup failed:', dbErr);
      return new Response(JSON.stringify({ success: false, error: 'Could not verify existing video access. Please try again later.' }), { status: 503, headers: corsHeaders });
    }

    // Trusted Premium Catalog fallback
    const HIDDEN_PREMIUM_VIDEO_IDS = new Set(['video_1793576406875', 'video_1793570249064', 'video_1793569224346']);
    if (HIDDEN_PREMIUM_VIDEO_IDS.has(videoId)) {
      return new Response(JSON.stringify({ success: false, error: 'This video is currently unavailable for new purchases.' }), { status: 404, headers: corsHeaders });
    }

    const TRUSTED_PREMIUM_CATALOG: Record<string, { price: number; title: string }> = {
      'video_1796641398903': {
        price: 199,
        title: 'Aadhaar Father Name Change | Complete Document List with Live Proof | Full & Final Guide',
      },
      'video_1793562264012': {
        price: 49,
        title: 'Aadhaar Card Father Name Update - Complete Step-by-Step Guide',
      },
    };

    // Server-controlled offer amounts: stored catalogue ₹499 -> ₹299, and ₹599 -> ₹399.
    // Never accept an arbitrary video ID or a client-supplied amount.
    const trustedVideo = TRUSTED_PREMIUM_CATALOG[videoId];
    let videoPrice = trustedVideo?.price || 0;
    let videoTitle = trustedVideo?.title || '';

    try {
      const videoRecord = await env.DB.prepare(
        'SELECT title, access_type, is_premium, is_active, price FROM videos WHERE id = ?'
      ).bind(videoId).first();

      const isPremiumRecord = videoRecord &&
        (videoRecord.access_type === 'premium' || Number(videoRecord.is_premium) === 1);
      if (!videoRecord || Number(videoRecord.is_active) !== 1 || !isPremiumRecord) {
        return new Response(JSON.stringify({ success: false, error: 'This premium video is not active for purchase yet. Please contact support.' }), { status: 404, headers: corsHeaders });
      }

      if (!trustedVideo) {
        const storedPrice = Number(videoRecord.price);
        if (storedPrice === 599 || storedPrice === 549) videoPrice = 399;
        else if (storedPrice === 499) videoPrice = 299;
        else if (storedPrice === 249) videoPrice = 199;
        else return new Response(JSON.stringify({ success: false, error: 'This video is not available for online purchase.' }), { status: 400, headers: corsHeaders });
      }
      videoTitle = videoRecord.title || videoTitle;
    } catch (dbErr) {
      console.error('D1 video purchase validation failed:', dbErr);
      return new Response(JSON.stringify({ success: false, error: 'Could not validate this video for purchase. Please try again later.' }), { status: 503, headers: corsHeaders });
    }

    // Generate unique order ID
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderId = `TANSHU_${timestamp}_${randomSuffix}`;

    const appId = env.CASHFREE_APP_ID;
    const secretKey = env.CASHFREE_SECRET_KEY;
    const isProd = env.CASHFREE_ENVIRONMENT === 'PRODUCTION';
    const cashfreeBaseUrl = isProd
      ? 'https://api.cashfree.com/pg/orders'
      : 'https://sandbox.cashfree.com/pg/orders';

    let paymentSessionId = '';
    let cfOrderId = '';

    if (appId && secretKey) {
      // Call live Cashfree PG Orders API
      const cfPayload = {
        order_id: orderId,
        order_amount: videoPrice,
        order_currency: 'INR',
        customer_details: {
          customer_id: `cust_${sanitizedPhone}`,
          customer_phone: sanitizedPhone,
          ...(customerEmail?.trim() ? { customer_email: customerEmail.trim() } : {}),
          customer_name: customerName.trim(),
        },
        order_meta: {
          return_url: `${new URL(request.url).origin}/?order_id={order_id}&video_id=${videoId}&payment_status=check`,
          notify_url: `${new URL(request.url).origin}/api/video/webhook`,
        },
        order_note: 'Tanshu Online video purchase. Customer accepted learning-purpose declaration, Video Learning Center Terms (/video-learning-terms) and Refund Policy (/video-learning-refund-policy).',
      };

      const cfResponse = await fetch(cashfreeBaseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-version': '2023-08-01',
          'x-client-id': appId,
          'x-client-secret': secretKey,
        },
        body: JSON.stringify(cfPayload),
      });

      const cfData = await cfResponse.json();

      if (!cfResponse.ok) {
        return new Response(
          JSON.stringify({
            success: false,
            error: cfData.message || 'Failed to initiate Cashfree order',
            details: cfData,
          }),
          { status: cfResponse.status, headers: corsHeaders }
        );
      }

      paymentSessionId = cfData.payment_session_id;
      cfOrderId = cfData.cf_order_id ? String(cfData.cf_order_id) : '';
    } else {
      // Credentials not yet added to Cloudflare Pages env
      paymentSessionId = `mock_session_${orderId}`;
    }

    // Persist pending order in D1 if available
    try {
      await env.DB.prepare(
        `INSERT INTO payment_orders (order_id, cf_order_id, video_id, order_amount, order_currency, customer_phone, customer_email, customer_name, payment_session_id, order_status, member_id)
         VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, ?, 'PENDING', NULL)`
      ).bind(
        orderId,
        cfOrderId,
        videoId,
        videoPrice,
        sanitizedPhone,
        customerEmail?.trim() || null,
        customerName.trim(),
        paymentSessionId
      ).run();
    } catch (dbErr) {
      console.error('D1 order persistence failed:', dbErr);
      return new Response(JSON.stringify({ success: false, error: 'Could not save your checkout securely. No payment should be completed; please try again later.' }), { status: 503, headers: corsHeaders });
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderId,
        paymentSessionId,
        orderAmount: videoPrice,
        orderCurrency: 'INR',
        videoTitle,
        environment: isProd ? 'PRODUCTION' : 'SANDBOX',
        gatewayConfigured: Boolean(appId && secretKey),
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: err.message || 'Internal server error while creating payment order',
      }),
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
