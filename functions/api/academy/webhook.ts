interface Env { DB?: any; CASHFREE_SECRET_KEY?: string; CASHFREE_WEBHOOK_SECRET?: string; }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
async function signature(timestamp: string, body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(timestamp + body)));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const secret = env.CASHFREE_WEBHOOK_SECRET || env.CASHFREE_SECRET_KEY;
    if (!secret || !env.DB) return json({ error: 'Academy webhook is not configured.' }, 503);
    const raw = await request.text();
    const timestamp = request.headers.get('x-webhook-timestamp') || '';
    const supplied = request.headers.get('x-webhook-signature') || '';
    if (!timestamp || !supplied || !safeEqual(await signature(timestamp, raw, secret), supplied)) return json({ error: 'Invalid Cashfree webhook signature.' }, 401);
    const ts = Number(timestamp);
    const millis = ts > 1e11 ? ts : ts * 1000;
    if (!Number.isFinite(millis) || Math.abs(Date.now() - millis) > 10 * 60 * 1000) return json({ error: 'Webhook timestamp is outside the allowed window.' }, 401);
    const event: any = JSON.parse(raw);
    const orderData = event.data?.order;
    const paymentData = event.data?.payment;
    const orderId = String(orderData?.order_id || '');
    if (!orderId.startsWith('TANSHU_ACAD_')) return json({ status: 'IGNORED' });
    const order = await env.DB.prepare('SELECT member_id, course_id, total_amount, currency, order_status FROM academy_payment_orders WHERE order_id = ?').bind(orderId).first();
    if (!order) return json({ error: 'Unknown Academy order.' }, 404);

    const orderStatus = String(orderData?.order_status || '').toUpperCase();
    const paymentStatus = String(paymentData?.payment_status || '').toUpperCase();
    if (orderStatus !== 'PAID' || paymentStatus !== 'SUCCESS' || event.type !== 'PAYMENT_SUCCESS_WEBHOOK') return json({ status: 'IGNORED_NON_FINAL_STATE' });
    const amount = Number(orderData.order_amount);
    if (!Number.isFinite(amount) || Math.abs(amount - Number(order.total_amount)) > 0.01 || String(orderData.order_currency || '').toUpperCase() !== 'INR' || String(order.currency).toUpperCase() !== 'INR') return json({ error: 'Webhook amount or currency mismatch.' }, 400);
    const paymentId = String(paymentData?.cf_payment_id || '');
    if (!paymentId) return json({ error: 'Missing Cashfree payment reference.' }, 400);
    if (String(order.order_status).toUpperCase() === 'PAID') return json({ status: 'ALREADY_PROCESSED' });
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    await env.DB.batch([
      env.DB.prepare("UPDATE academy_payment_orders SET order_status = 'PAID', cf_payment_id = ?, raw_verification_json = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ? AND order_status = 'PENDING'")
        .bind(paymentId, raw, orderId),
      env.DB.prepare("INSERT INTO academy_course_access (member_id, course_id, order_id, expires_at, is_revoked) VALUES (?, ?, ?, ?, 0) ON CONFLICT(member_id, course_id) DO UPDATE SET order_id = excluded.order_id, granted_at = CURRENT_TIMESTAMP, expires_at = excluded.expires_at, is_revoked = 0")
        .bind(order.member_id, order.course_id, orderId, expiresAt),
    ]);
    return json({ status: 'SUCCESS', orderId });
  } catch (error) {
    console.error('Academy Cashfree webhook failed:', error);
    return json({ error: 'Could not process Academy payment notification.' }, 500);
  }
}
