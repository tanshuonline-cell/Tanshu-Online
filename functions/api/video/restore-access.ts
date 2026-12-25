// Cloudflare Pages Function: /api/video/restore-access
// Re-issues a premium-video session only after Cashfree confirms a matching paid order.
interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; ADMIN_SECRET_TOKEN?: string; [key: string]: any; }
async function createSignature(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Content-Type': 'application/json' };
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
  try {
    const body = await request.json().catch(() => ({})) as { action?: string; orderId?: string; customerPhone?: string; customerName?: string; videoId?: string };
    let orderId = String(body.orderId || '').trim();
    const phone = String(body.customerPhone || '').replace(/\D/g, '').slice(-10);
    const videoId = String(body.videoId || '').trim();
    const customerName = String(body.customerName || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
    const normalizedCustomerName = customerName.toLocaleLowerCase('en-IN');
    const listOrders = body.action === 'list_orders';
    if ((!listOrders && body.action !== 'restore_by_order') || (body.action === 'restore_by_order' && (!orderId || orderId.length > 64)) || ((listOrders || body.action === 'restore_by_order') && (!customerName || customerName.length > 100)) || phone.length !== 10 || !videoId) {
      return new Response(JSON.stringify({ success: false, authorized: false, error: 'Enter the registered 10-digit mobile number to find and verify your previous payment.' }), { status: 400, headers });
    }
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || !env.ADMIN_SECRET_TOKEN || env.CASHFREE_APP_ID.includes('YOUR_') || env.ADMIN_SECRET_TOKEN.includes('YOUR_')) {
      return new Response(JSON.stringify({ success: false, authorized: false, error: 'Secure access restoration is not configured. Please contact support with your Cashfree receipt.' }), { status: 503, headers });
    }
    const base = env.CASHFREE_ENVIRONMENT === 'PRODUCTION' ? 'https://api.cashfree.com/pg/orders/' : 'https://sandbox.cashfree.com/pg/orders/';

    // Read-only discovery: return every matching order with a fresh Cashfree status.
    // This action never creates an entitlement or session token.
    if (body.action === 'list_orders') {
      const found = await env.DB.prepare(
        `SELECT order_id, cf_order_id, customer_name, raw_verification_json, order_amount, order_currency, created_at, order_status FROM payment_orders WHERE substr(replace(replace(replace(replace(replace(customer_phone, '+', ''), ' ', ''), '-', ''), '(', ''), ')', ''), -10) = ? AND video_id = ? ORDER BY created_at DESC`
      ).bind(phone, videoId).all();
      const orders: any[] = [];
      for (const row of (found?.results || [])) {
        const candidateId = String(row.order_id || '');
        if (!candidateId) continue;
        try {
          const snapshot = await getCashfreePaymentSnapshot(base, candidateId, env, Number(row.order_amount), String(row.order_currency || 'INR'));
          const storedVerification = (() => { try { return JSON.parse(String(row.raw_verification_json || '{}')); } catch { return {}; } })();
          const verifiedName = String(snapshot.order?.customer_details?.customer_name || storedVerification.customer_details?.customer_name || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
          orders.push({ orderId: candidateId, cfOrderId: row.cf_order_id ? String(row.cf_order_id) : null, customerName: String(row.customer_name || verifiedName || 'Customer'), amount: Number(row.order_amount || 0), currency: String(row.order_currency || 'INR'), createdAt: row.created_at || null, status: snapshot.status, paymentAttempts: snapshot.attempts, nameMatches: Boolean(verifiedName) && verifiedName.toLocaleLowerCase('en-IN') === normalizedCustomerName });
        } catch {
          orders.push({ orderId: candidateId, cfOrderId: row.cf_order_id ? String(row.cf_order_id) : null, customerName: String(row.customer_name || 'Customer'), amount: Number(row.order_amount || 0), currency: String(row.order_currency || 'INR'), createdAt: row.created_at || null, status: 'VERIFICATION_UNAVAILABLE', paymentAttempts: [] });
        }
        }
      return new Response(JSON.stringify({ success: true, orders }), { status: 200, headers });
    }

    let order: any = null;
    let cfData: any = null;
    let successfulPayment: any = null;
    {
      order = await env.DB.prepare('SELECT video_id, customer_phone, customer_email, customer_name, raw_verification_json, order_amount, order_currency, created_at FROM payment_orders WHERE order_id = ?').bind(orderId).first();
      if (!order || String(order.video_id) !== videoId || String(order.customer_phone || '').replace(/\D/g, '').slice(-10) !== phone) {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'Order reference, registered mobile number, or video does not match our records.' }), { status: 403, headers });
      }
      let snapshot: any;
      try { snapshot = await getCashfreePaymentSnapshot(base, orderId, env, Number(order.order_amount), String(order.order_currency || 'INR')); }
      catch { return new Response(JSON.stringify({ success: false, authorized: false, error: 'Cashfree could not verify this order and its payment attempts right now. No access was restored.' }), { status: 502, headers }); }
      cfData = snapshot.order;
      const storedVerification = (() => { try { return JSON.parse(String(order.raw_verification_json || '{}')); } catch { return {}; } })();
      const verifiedName = String(cfData?.customer_details?.customer_name || storedVerification.customer_details?.customer_name || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
      if (!verifiedName || verifiedName.toLocaleLowerCase('en-IN') !== normalizedCustomerName) {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'Customer name does not match the name verified by Cashfree for this payment.' }), { status: 403, headers });
      }
      order.customer_name = order.customer_name || verifiedName;
      successfulPayment = snapshot.successfulPayment;
      if (snapshot.status !== 'PAID_CONFIRMED' || !snapshot.successfulPayment) return new Response(JSON.stringify({ success: false, authorized: false, error: 'Cashfree has not confirmed a matching successful payment attempt. No access was restored.' }), { status: 409, headers });
      cfData.cf_payment_id = snapshot.successfulPayment.cfPaymentId;
    }
    const accessId = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await env.DB.prepare("UPDATE payment_orders SET order_status = 'PAID', customer_name = COALESCE(NULLIF(customer_name, ''), ?), cf_payment_id = ?, payment_method = 'Cashfree Checkout', raw_verification_json = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?").bind(order.customer_name || customerName, cfData.cf_payment_id ? String(cfData.cf_payment_id) : null, JSON.stringify(cfData), orderId).run();
    await env.DB.prepare(`INSERT INTO customer_video_access (id, customer_phone, customer_email, video_id, order_id, is_revoked) VALUES (?, ?, ?, ?, ?, 0) ON CONFLICT(customer_phone, video_id) DO UPDATE SET order_id = excluded.order_id, is_revoked = 0, updated_at = CURRENT_TIMESTAMP`).bind(accessId, phone, order.customer_email || null, videoId, orderId).run();
    const payload = btoa(JSON.stringify({ p: phone, v: videoId, o: orderId, t: Date.now(), exp: Date.now() + 30 * 24 * 60 * 60 * 1000 }));
    const token = payload + '.' + await createSignature(payload, env.ADMIN_SECRET_TOKEN);
    const responseHeaders = new Headers(headers);
    responseHeaders.set('Set-Cookie', `tanshu_video_${videoId}_access=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
    const paymentDate = successfulPayment.paymentTime || cfData.order_time || order.created_at || null;
    return new Response(JSON.stringify({
      success: true,
      authorized: true,
      videoId,
      customerPhone: phone,
      sessionToken: token,
      receipt: {
        customerName: String(order.customer_name || customerName),
        customerPhone: phone,
        orderId,
        amount: Number(order.order_amount),
        paymentDate,
        cfPaymentId: successfulPayment.cfPaymentId,
      },
      message: 'Cashfree payment re-verified. Your video access has been restored.',
    }), { status: 200, headers: responseHeaders });
  } catch (error: any) {
    console.error('Video access restoration failed:', error);
    return new Response(JSON.stringify({ success: false, authorized: false, error: 'Could not restore access right now. Please contact support with your Cashfree order reference.' }), { status: 500, headers });
  }
}
export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204, headers }); }
