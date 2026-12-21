import { readCustomerSession } from '../csp/_auth';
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

async function getVerifiedMember(request: Request, env: Env): Promise<{ id: string; email: string; name: string } | null> {
  if (!env.DB) return null;
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  if (!match) {
    const cspSession = env.CSP_SESSION_SECRET ? await readCustomerSession(request, env.CSP_SESSION_SECRET) : null;
    if (!cspSession) return null;
    const cspCustomer = await env.DB.prepare('SELECT id, email, status, member_id FROM csp_customers WHERE id = ? AND email = ?').bind(cspSession.id, cspSession.email).first();
    if (!cspCustomer || cspCustomer.status !== 'active' || !cspCustomer.member_id) return null;
    const cspMember = await env.DB.prepare("SELECT id, email, display_name, status FROM website_members WHERE id = ?").bind(cspCustomer.member_id).first();
    if (!cspMember || cspMember.status !== 'active') return null;
    return { id: String(cspMember.id), email: String(cspMember.email), name: String(cspMember.display_name || '') };
  }
  const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
  if (!secret) return null;
  try {
    const token = decodeURIComponent(match[1]);
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(parts[0]));
    const expected = Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, '0')).join('');
    if (expected !== parts[1]) return null;
    const payload = JSON.parse(atob(parts[0]));
    if (!payload.memberId || !payload.exp || payload.exp < Date.now()) return null;
    const member = await env.DB.prepare("SELECT id, email, display_name, status FROM website_members WHERE id = ?").bind(payload.memberId).first();
    if (!member || member.status !== 'active' || member.email !== payload.email) return null;
    return { id: String(member.id), email: String(member.email), name: String(member.display_name || '') };
  } catch { return null; }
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
    const member = await getVerifiedMember(request, env);
    if (!member) return new Response(JSON.stringify({ success: false, requiresSignIn: true, error: 'Please sign in with your verified Google Gmail account before continuing to payment.' }), { status: 401, headers: corsHeaders });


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
        'SELECT id, order_id FROM customer_video_access WHERE customer_phone = ? AND video_id = ? AND is_revoked = 0'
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
        "SELECT order_id FROM payment_orders WHERE customer_phone = ? AND video_id = ? AND order_status = 'PAID' ORDER BY updated_at DESC LIMIT 1"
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
          customer_email: member.email,
          customer_name: member.name || customerName || 'Tanshu Customer',
        },
        order_meta: {
          return_url: `${new URL(request.url).origin}/?order_id={order_id}&video_id=${videoId}&payment_status=check`,
          notify_url: `${new URL(request.url).origin}/api/video/webhook`,
        },
        order_note: `Purchase of ${videoTitle} on Tanshu Online. Customer separately accepted the educational/informational/learning purpose declaration, Video Learning Center Terms & Conditions (/video-learning-terms), and Video Learning Center Refund Policy (/video-learning-refund-policy) at checkout.`,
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
        `INSERT INTO payment_orders (order_id, cf_order_id, video_id, order_amount, order_currency, customer_phone, customer_email, payment_session_id, order_status, member_id)
         VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, 'PENDING', ?)`
      ).bind(
        orderId,
        cfOrderId,
        videoId,
        videoPrice,
        sanitizedPhone,
        member.email,
        paymentSessionId,
        member.id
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
