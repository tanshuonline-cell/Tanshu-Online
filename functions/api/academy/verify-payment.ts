interface Env {
  DB?: any;
  CASHFREE_APP_ID?: string;
  CASHFREE_SECRET_KEY?: string;
  CASHFREE_ENVIRONMENT?: string;
  CONTACT_SESSION_SECRET?: string;
  CSP_SESSION_SECRET?: string;
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function getMemberId(request: Request, env: Env): Promise<string | null> {
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
  if (!match || !secret || !env.DB) return null;
  try {
    const parts = decodeURIComponent(match[1]).split('.');
    if (parts.length !== 2) return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(parts[0]));
    const expected = Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
    if (expected !== parts[1]) return null;
    const payload = JSON.parse(atob(parts[0]));
    if (!payload.memberId || !payload.exp || payload.exp < Date.now()) return null;
    const member = await env.DB.prepare('SELECT id, email, status FROM website_members WHERE id = ?').bind(payload.memberId).first();
    return member?.status === 'active' && String(member.email).toLowerCase() === String(payload.email).toLowerCase() ? String(member.id) : null;
  } catch { return null; }
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const memberId = await getMemberId(request, env);
    if (!memberId) return json({ success: false, isPaid: false, requiresSignIn: true, error: 'Sign in with the same verified Gmail account used for checkout.' }, 401);
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY) return json({ success: false, isPaid: false, error: 'Academy payment verification is not configured.' }, 503);
    const body = await request.json().catch(() => ({})) as { orderId?: string };
    const orderId = String(body.orderId || '');
    if (!/^TANSHU_ACAD_[A-Za-z0-9_]{8,60}$/.test(orderId)) return json({ success: false, isPaid: false, error: 'Invalid Academy order reference.' }, 400);

    const order = await env.DB.prepare(
      'SELECT order_id, member_id, course_id, total_amount, currency, order_status FROM academy_payment_orders WHERE order_id = ?'
    ).bind(orderId).first();
    if (!order || String(order.member_id) !== memberId) return json({ success: false, isPaid: false, error: 'This order does not belong to the signed-in Gmail account.' }, 403);
    if (String(order.order_status).toUpperCase() === 'PAID') {
      const existing = await env.DB.prepare('SELECT expires_at, is_revoked FROM academy_course_access WHERE member_id = ? AND course_id = ?').bind(memberId, order.course_id).first();
      if (existing) {
        const active = Number(existing.is_revoked) === 0 && Number.isFinite(Date.parse(String(existing.expires_at || ''))) && Date.parse(String(existing.expires_at)) > Date.now();
        return json({ success: true, isPaid: active, courseId: order.course_id, expiresAt: active ? existing.expires_at : null, message: active ? 'Course access is active.' : 'The saved course access is expired or revoked.' });
      }
      const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
      await env.DB.prepare("INSERT INTO academy_course_access (member_id, course_id, order_id, expires_at, is_revoked) VALUES (?, ?, ?, ?, 0) ON CONFLICT(member_id, course_id) DO UPDATE SET order_id = excluded.order_id, granted_at = CURRENT_TIMESTAMP, expires_at = excluded.expires_at, is_revoked = 0").bind(memberId, order.course_id, orderId, expiresAt).run();
      return json({ success: true, isPaid: true, orderId, courseId: order.course_id, expiresAt, message: 'Paid order reconciled and course access activated for 365 days.' });
    }

    const requestHost = new URL(request.url).hostname.toLowerCase();
    const useProductionGateway = requestHost === 'tanshu-online.pages.dev' && env.CASHFREE_ENVIRONMENT === 'PRODUCTION';
    const base = useProductionGateway ? 'https://api.cashfree.com/pg/orders/' : 'https://sandbox.cashfree.com/pg/orders/';
    const response = await fetch(base + encodeURIComponent(orderId), {
      headers: { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY },
    });
    const cf: any = await response.json().catch(() => ({}));
    if (!response.ok) return json({ success: false, isPaid: false, error: cf.message || 'Cashfree order status could not be checked.' }, response.status || 502);
    const paidAmount = Number(cf.order_amount);
    const savedAmount = Number(order.total_amount);
    if (String(cf.order_id || '') !== orderId || !Number.isFinite(paidAmount) || Math.abs(paidAmount - savedAmount) > 0.01 || String(cf.order_currency || '').toUpperCase() !== 'INR' || String(order.currency).toUpperCase() !== 'INR') {
      return json({ success: false, isPaid: false, error: 'Cashfree order ID, amount or currency did not match the saved Academy order.' }, 400);
    }
    if (String(cf.order_status || '').toUpperCase() !== 'PAID') {
      const status = String(cf.order_status || 'PENDING').toUpperCase();
      if (['FAILED', 'USER_DROPPED', 'EXPIRED'].includes(status)) {
        await env.DB.prepare("UPDATE academy_payment_orders SET order_status = 'FAILED', raw_verification_json = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ? AND order_status != 'PAID'").bind(JSON.stringify(cf), orderId).run();
      }
      return json({ success: true, isPaid: false, orderStatus: status, message: 'Payment is not confirmed. The course remains locked.' });
    }

    const paymentsResponse = await fetch(base + encodeURIComponent(orderId) + '/payments', {
      headers: { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY },
    });
    const payments: any = await paymentsResponse.json().catch(() => []);
    if (!paymentsResponse.ok || !Array.isArray(payments)) return json({ success: false, isPaid: false, error: 'Cashfree payment details could not be confirmed.' }, paymentsResponse.status || 502);
    const successfulPayment = payments.find((payment: any) => String(payment.payment_status || '').toUpperCase() === 'SUCCESS');
    const paymentId = successfulPayment?.cf_payment_id ? String(successfulPayment.cf_payment_id) : '';
    if (!paymentId) return json({ success: false, isPaid: false, error: 'Cashfree has not returned a successful payment reference yet.' }, 409);
    const rawVerification = JSON.stringify({ order: cf, successfulPayment });
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    await env.DB.batch([
      env.DB.prepare("UPDATE academy_payment_orders SET order_status = 'PAID', cf_payment_id = ?, raw_verification_json = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ? AND member_id = ? AND order_status = 'PENDING'")
        .bind(paymentId, rawVerification, orderId, memberId),
      env.DB.prepare("INSERT INTO academy_course_access (member_id, course_id, order_id, expires_at, is_revoked) VALUES (?, ?, ?, ?, 0) ON CONFLICT(member_id, course_id) DO UPDATE SET order_id = excluded.order_id, granted_at = CURRENT_TIMESTAMP, expires_at = excluded.expires_at, is_revoked = 0")
        .bind(memberId, order.course_id, orderId, expiresAt),
    ]);
    return json({ success: true, isPaid: true, orderId, courseId: order.course_id, expiresAt, message: 'Cashfree payment verified. Academy course access is active for 365 days.' });
  } catch (error) {
    console.error('Academy payment verification failed:', error);
    return json({ success: false, isPaid: false, error: 'Could not verify the Academy payment. Please retry or contact support with your order ID.' }, 500);
  }
}
