import { readCustomerSession } from '../csp/_auth';
// Cloudflare Pages Function: /api/video/verify-payment
// Purpose: Server-side verification of payment with Cashfree API and customer entitlement granting with secure session token & cookies

interface Env {
  DB?: any;
  CASHFREE_APP_ID?: string;
  CASHFREE_SECRET_KEY?: string;
  CASHFREE_ENVIRONMENT?: string; // 'SANDBOX' or 'PRODUCTION'
  ADMIN_SECRET_TOKEN?: string;
  CONTACT_SESSION_SECRET?: string;
  CSP_SESSION_SECRET?: string;
  [key: string]: any;
}

// Simple Web Crypto HMAC-SHA256 signature
async function createSignature(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function getSessionMemberId(request: Request, env: Env): Promise<string | null> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  if (!match) {
    const cspSession = env.CSP_SESSION_SECRET ? await readCustomerSession(request, env.CSP_SESSION_SECRET) : null;
    if (!cspSession) return null;
    const cspCustomer = await env.DB.prepare('SELECT id, email, status, member_id FROM csp_customers WHERE id = ? AND email = ?').bind(cspSession.id, cspSession.email).first();
    if (!cspCustomer || cspCustomer.status !== 'active' || !cspCustomer.member_id) return null;
    const cspMember = await env.DB.prepare("SELECT id, status FROM website_members WHERE id = ?").bind(cspCustomer.member_id).first();
    return cspMember?.status === 'active' ? String(cspMember.id) : null;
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
    const member = await env.DB.prepare("SELECT id, status FROM website_members WHERE id = ?").bind(payload.memberId).first();
    return member?.status === 'active' ? String(member.id) : null;
  } catch { return null; }
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const corsHeaders: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  };

  try {
    const body = await request.json().catch(() => ({}));
    const { orderId } = body as { orderId?: string };

    if (!orderId || typeof orderId !== 'string' || orderId.length > 64) {
      return new Response(
        JSON.stringify({ success: false, isPaid: false, error: 'A valid orderId is required.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Never verify or grant access without a recorded order and a private server signing key.
    if (!env.DB) {
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Secure payment verification is temporarily unavailable.' }), { status: 503, headers: corsHeaders });
    }
    const signingKey = env.ADMIN_SECRET_TOKEN;
    if (!signingKey || signingKey.includes('YOUR_')) {
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Secure customer sessions are not configured on the server.' }), { status: 503, headers: corsHeaders });
    }

    let orderRecord: any;
    try {
      orderRecord = await env.DB.prepare(
        'SELECT video_id, customer_phone, customer_email, customer_name, order_amount, order_currency, order_status, member_id FROM payment_orders WHERE order_id = ?'
      ).bind(orderId).first();
    } catch (dbErr) {
      console.error('D1 order validation failed:', dbErr);
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Could not verify the payment order.' }), { status: 503, headers: corsHeaders });
    }
    if (!orderRecord || !orderRecord.video_id || !orderRecord.customer_phone) {
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'The payment order was not found. Please contact support with your order reference.' }), { status: 404, headers: corsHeaders });
    }
    if (orderRecord.member_id) {
      const sessionMemberId = await getSessionMemberId(request, env);
      if (!sessionMemberId || sessionMemberId !== String(orderRecord.member_id)) {
        return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Please sign in with the same TANSHU ONLINE Gmail account used to start this payment.' }), { status: 403, headers: corsHeaders });
      }
    }

    const sanitizedPhone = String(orderRecord.customer_phone).replace(/\D/g, '').slice(-10);
    if (sanitizedPhone.length !== 10) {
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'The saved customer details for this order are invalid.' }), { status: 409, headers: corsHeaders });
    }
    const videoId = String(orderRecord.video_id);

    const appId = env.CASHFREE_APP_ID;
    const secretKey = env.CASHFREE_SECRET_KEY;
    const isProd = env.CASHFREE_ENVIRONMENT === 'PRODUCTION';
    const cashfreeBaseUrl = isProd
      ? `https://api.cashfree.com/pg/orders/${orderId}`
      : `https://sandbox.cashfree.com/pg/orders/${orderId}`;

    let isPaid = false;
    let cfPaymentId: string | undefined;
    let paymentMethod: string | undefined;
    let rawVerification: any = null;

    if (!appId || !secretKey || appId.includes('YOUR_')) {
      return new Response(
        JSON.stringify({
          success: false,
          isPaid: false,
          error: 'Cashfree API credentials are not configured or invalid on the server. Payment verification failed closed.',
        }),
        { status: 503, headers: corsHeaders }
      );
    }

    // Query Cashfree Server-to-Server API
    const cfResponse = await fetch(cashfreeBaseUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': '2023-08-01',
        'x-client-id': appId,
        'x-client-secret': secretKey,
      },
    });

    const cfData = await cfResponse.json();
    rawVerification = cfData;

    if (!cfResponse.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          isPaid: false,
          error: cfData.message || 'Could not query Cashfree order status from payment gateway.',
        }),
        { status: cfResponse.status, headers: corsHeaders }
      );
    }

    const verifiedAmount = Number(cfData.order_amount);
    const recordedAmount = Number(orderRecord.order_amount);
    if (
      String(cfData.order_id || '') !== orderId ||
      !Number.isFinite(verifiedAmount) ||
      !Number.isFinite(recordedAmount) ||
      Math.abs(verifiedAmount - recordedAmount) > 0.01 ||
      String(cfData.order_currency || '').toUpperCase() !== String(orderRecord.order_currency || 'INR').toUpperCase() ||
      String(orderRecord.order_currency || 'INR').toUpperCase() !== 'INR'
    ) {
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Cashfree order ID, amount or currency does not match the recorded order.' }), { status: 400, headers: corsHeaders });
    }

    if (cfData.order_status === 'PAID') {
      isPaid = true;
      cfPaymentId = cfData.cf_payment_id ? String(cfData.cf_payment_id) : undefined;
    } else {
      return new Response(
        JSON.stringify({
          success: true,
          isPaid: false,
          orderStatus: cfData.order_status,
          videoId,
          message: `Order status is currently ${cfData.order_status}. Video remains locked until payment is confirmed.`,
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    if (!isPaid) {
      return new Response(
        JSON.stringify({
          success: true,
          isPaid: false,
          error: 'Payment verification failed: Order is not marked as PAID.',
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    // Persist and grant access in D1 database
    const accessId = `acc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    try {
      // Persist verified payment and grant video access. Any D1 failure blocks session issuance.
      await env.DB.prepare(
        `UPDATE payment_orders
         SET order_status = 'PAID',
             cf_payment_id = ?,
             payment_method = ?,
             raw_verification_json = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE order_id = ?`
      ).bind(
        cfPaymentId || null,
        paymentMethod || 'Cashfree Checkout',
        JSON.stringify(rawVerification),
        orderId
      ).run();

      await env.DB.prepare(
        `INSERT INTO customer_video_access (id, customer_phone, customer_email, video_id, order_id, is_revoked, member_id)
         VALUES (?, ?, ?, ?, ?, 0, ?)
         ON CONFLICT(customer_phone, video_id) DO UPDATE SET
           order_id = excluded.order_id,
           member_id = COALESCE(excluded.member_id, customer_video_access.member_id),
           is_revoked = 0,
           updated_at = CURRENT_TIMESTAMP`
       ).bind(accessId, sanitizedPhone, orderRecord.customer_email || null, videoId, orderId, orderRecord.member_id || null).run();
    } catch (dbErr) {
      console.error('D1 payment entitlement write failed:', dbErr);
      return new Response(JSON.stringify({ success: false, isPaid: false, error: 'Payment was verified, but access could not be saved. Please contact support with your order ID.' }), { status: 503, headers: corsHeaders });
    }

    // Generate secure customer session token specifically for this (phone, videoId)
    const payloadStr = JSON.stringify({
      p: sanitizedPhone,
      v: videoId,
      o: orderId,
      t: Date.now(),
      exp: Date.now() + 30 * 24 * 3600 * 1000, // 30 days
    });
    const b64Payload = btoa(payloadStr);
    const signature = await createSignature(b64Payload, signingKey);
    const sessionToken = `${b64Payload}.${signature}`;

    // Set secure HTTP-only cookie for stream token requests
    corsHeaders['Set-Cookie'] = `tanshu_video_${videoId}_access=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;

    return new Response(
      JSON.stringify({
        success: true,
        isPaid: true,
        orderId,
        videoId,
        customerPhone: sanitizedPhone,
        customerEmail: orderRecord.customer_email || null,
        customerName: orderRecord.customer_name || '',
        orderAmount: Number(orderRecord.order_amount || 0),
        paymentDate: new Date().toISOString(),
        sessionToken,
        message: 'Payment verified and video unlocked successfully.',
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        isPaid: false,
        error: err.message || 'Internal server error while verifying payment',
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
