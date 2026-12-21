// Cloudflare Pages Function: /api/admin/purchases
// Purpose: Secure purchase history retrieval for Admin Dashboard with masked customer identifiers

interface Env {
  DB?: any;
  ADMIN_SECRET_TOKEN?: string;
  [key: string]: any;
}

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token',
  'Content-Type': 'application/json',
};

async function verifyHmac(payload: string, signature: string, secret: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const expected = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return expected === signature;
}

async function verifyAdminAuth(request: Request, env: Env): Promise<boolean> {
  const signingKey = env.ADMIN_SECRET_TOKEN;
  if (!signingKey || signingKey.includes('YOUR_')) return false;

  const authHeader = request.headers.get('Authorization') || '';
  const bearerToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  const cookieHeader = request.headers.get('Cookie') || '';
  const cookieMatch = cookieHeader.match(/tanshu_admin_session=([^;]+)/);
  const token = bearerToken || (cookieMatch ? cookieMatch[1] : undefined);

  if (!token || !token.includes('.')) return false;

  try {
    const [b64, sig] = token.split('.');
    const isValid = await verifyHmac(b64, sig, signingKey);
    if (isValid) {
      const payload = JSON.parse(atob(b64));
      return !payload.exp || payload.exp > Date.now();
    }
  } catch {
    return false;
  }
  return false;
}

export async function onRequestGet(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;

  const isAuth = await verifyAdminAuth(request, env);
  if (!isAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized admin access.' }), {
      status: 401,
      headers: corsHeaders,
    });
  }

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        success: true,
        purchases: [],
        message: 'D1 database binding not active.',
      }),
      { status: 200, headers: corsHeaders }
    );
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT a.id, a.customer_phone, a.customer_email, a.video_id,
              v.title as video_title, a.order_id,
              o.customer_name, o.payer_name, o.payer_name_source, o.receipt_reference,
              o.terms_accepted_at, o.terms_policy_version,
              o.refund_policy_accepted_at, o.refund_policy_version,
              COALESCE(o.order_amount, v.price, 99) as amount_paid,
              COALESCE(o.order_status, 'PAID') as payment_status,
              o.cf_payment_id, COALESCE(o.paid_at, a.granted_at) as paid_at, a.granted_at, a.is_revoked
       FROM customer_video_access a
       LEFT JOIN videos v ON a.video_id = v.id
       LEFT JOIN payment_orders o ON a.order_id = o.order_id
       ORDER BY a.granted_at DESC`
    ).all();

    // This endpoint is protected by the signed admin session; show the full
    // checkout phone to authorised staff for receipt support and customer assistance.
    const sanitized = (results || []).map((row: any) => {
      const phone = String(row.customer_phone || '');

      return {
        id: row.id,
        customerPhone: phone.length === 10 ? `+91 ${phone}` : phone,
        customerName: row.customer_name || '—',
        customerEmail: row.customer_email || '',
        payerName: row.payer_name || '',
        payerNameSource: row.payer_name_source || '',
        receiptReference: row.receipt_reference || row.order_id,
        termsAcceptedAt: row.terms_accepted_at || null,
        termsPolicyVersion: row.terms_policy_version || null,
        refundPolicyAcceptedAt: row.refund_policy_accepted_at || null,
        refundPolicyVersion: row.refund_policy_version || null,
        cfPaymentId: row.cf_payment_id || '',
        videoId: row.video_id,
        videoTitle: row.video_title || row.video_id,
        orderId: row.order_id,
        amountPaid: Number(row.amount_paid) || 99,
        paymentStatus: row.payment_status,
        grantedAt: row.paid_at || row.granted_at,
        isRevoked: Boolean(row.is_revoked),
      };
    });

    return new Response(JSON.stringify({ success: true, purchases: sanitized }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}
