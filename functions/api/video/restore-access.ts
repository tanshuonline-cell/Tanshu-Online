// Cloudflare Pages Function: /api/video/restore-access
// Re-issues a premium-video session only after Cashfree confirms a matching paid order.
interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; ADMIN_SECRET_TOKEN?: string; [key: string]: any; }
async function createSignature(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Content-Type': 'application/json' };
export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;
  try {
    const body = await request.json().catch(() => ({})) as { action?: string; orderId?: string; customerPhone?: string; customerName?: string; videoId?: string };
    let orderId = String(body.orderId || '').trim();
    const phone = String(body.customerPhone || '').replace(/\D/g, '').slice(-10);
    const videoId = String(body.videoId || '').trim();
    const customerName = String(body.customerName || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
    const normalizedCustomerName = customerName.toLocaleLowerCase('en-IN');
    const restoreByPhone = body.action === 'restore_by_phone';
    const listOrders = body.action === 'list_orders';
    if ((!restoreByPhone && !listOrders && body.action !== 'restore_by_order') || (body.action === 'restore_by_order' && (!orderId || orderId.length > 64)) || ((listOrders || body.action === 'restore_by_order') && (!customerName || customerName.length > 100)) || phone.length !== 10 || !videoId) {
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
        `SELECT order_id, customer_name, order_amount, order_currency, created_at, order_status FROM payment_orders WHERE substr(replace(replace(replace(replace(replace(customer_phone, '+', ''), ' ', ''), '-', ''), '(', ''), ')', ''), -10) = ? AND video_id = ? ORDER BY created_at DESC`
      ).bind(phone, videoId).all();
      const orders: any[] = [];
      for (const row of (found?.results || [])) {
        const candidateId = String(row.order_id || '');
        if (!candidateId) continue;
        try {
          const check = await fetch(base + encodeURIComponent(candidateId), {
            headers: { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY }
          });
          const gateway = await check.json().catch(() => ({})) as any;
          let paymentStatus = 'VERIFICATION_UNAVAILABLE';
          if (check.ok && String(gateway.order_id || '') === candidateId) {
            const amountMatches = Number.isFinite(Number(gateway.order_amount)) &&
              Math.abs(Number(gateway.order_amount) - Number(row.order_amount)) <= 0.01;
            const currencyMatches = String(gateway.order_currency || '').toUpperCase() === String(row.order_currency || 'INR').toUpperCase() &&
              String(row.order_currency || 'INR').toUpperCase() === 'INR';
            paymentStatus = amountMatches && currencyMatches
              ? (gateway.order_status === 'PAID' ? 'PAID_CONFIRMED' : String(gateway.order_status || 'UNKNOWN').toUpperCase())
              : 'ORDER_DETAILS_MISMATCH';
          }
          orders.push({
            orderId: candidateId,
            customerName: String(row.customer_name || 'Customer'),
            amount: Number(row.order_amount || 0),
            currency: String(row.order_currency || 'INR'),
            createdAt: row.created_at || null,
            status: paymentStatus,
            nameMatches: String(row.customer_name || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN') === normalizedCustomerName
          });
        } catch {
          orders.push({
            orderId: candidateId,
            customerName: String(row.customer_name || 'Customer'),
            amount: Number(row.order_amount || 0),
            currency: String(row.order_currency || 'INR'),
            createdAt: row.created_at || null,
            status: 'VERIFICATION_UNAVAILABLE'
          });
        }
      }
      return new Response(JSON.stringify({ success: true, orders }), { status: 200, headers });
    }

    let order: any = null;
    let cfData: any = null;
    if (restoreByPhone) {
      // Search recent server-created orders for this exact video and registered phone.
      // Every candidate is independently verified with Cashfree; phone alone never grants access.
      const candidates = await env.DB.prepare(
        `SELECT order_id, video_id, customer_phone, customer_email, order_amount, order_currency FROM payment_orders WHERE customer_phone = ? AND video_id = ? AND order_status IN ('PENDING', 'PAID') ORDER BY created_at DESC LIMIT 20`
      ).bind(phone, videoId).all();
      // Limit the gateway checks to the 20 most recent orders, then inspect that window
      // from oldest to newest so a duplicate charge does not replace the first paid order.
      const orderedCandidates = [...(candidates?.results || [])].reverse();
      let verificationUnavailable = false;
      for (const candidate of orderedCandidates) {
        const candidateId = String(candidate.order_id || '');
        if (!candidateId) continue;
        const check = await fetch(base + encodeURIComponent(candidateId), { headers: { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY } });
        const data = await check.json().catch(() => ({})) as any;
        if (!check.ok) {
          verificationUnavailable = true;
          continue;
        }
        const matches = String(data.order_id || '') === candidateId &&
          data.order_status === 'PAID' &&
          Number.isFinite(Number(data.order_amount)) &&
          Math.abs(Number(data.order_amount) - Number(candidate.order_amount)) <= 0.01 &&
          String(data.order_currency || '').toUpperCase() === String(candidate.order_currency || 'INR').toUpperCase() &&
          String(candidate.order_currency || 'INR').toUpperCase() === 'INR';
        if (matches && !order) { orderId = candidateId; order = candidate; cfData = data; }
      }
      // If any candidate could not be checked, we cannot safely determine which paid order
      // should own the entitlement. Fail closed rather than silently selecting a duplicate.
      if (verificationUnavailable) {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'Cashfree is temporarily unable to verify every previous order. No access or new payment was created. Please try again shortly.' }), { status: 502, headers });
      }
      if (!order || !cfData) {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'We could not find a Cashfree-confirmed successful payment for this video and mobile number. Please do not make another payment yet; contact support so the payment can be checked.' }), { status: 409, headers });
      }
    } else {
      order = await env.DB.prepare('SELECT video_id, customer_phone, customer_email, customer_name, order_amount, order_currency FROM payment_orders WHERE order_id = ?').bind(orderId).first();
      if (!order || String(order.video_id) !== videoId || String(order.customer_phone || '').replace(/\D/g, '').slice(-10) !== phone || String(order.customer_name || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN') !== normalizedCustomerName) {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'Order reference, registered mobile number, or video does not match our records.' }), { status: 403, headers });
      }
      const cfResponse = await fetch(base + encodeURIComponent(orderId), { headers: { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY } });
      cfData = await cfResponse.json().catch(() => ({})) as any;
      if (!cfResponse.ok) return new Response(JSON.stringify({ success: false, authorized: false, error: 'Cashfree could not verify this order right now. Please try again later.' }), { status: 502, headers });
      if (String(cfData.order_id || '') !== orderId || cfData.order_status !== 'PAID' ||
          !Number.isFinite(Number(cfData.order_amount)) || Math.abs(Number(cfData.order_amount) - Number(order.order_amount)) > 0.01 ||
          String(cfData.order_currency || '').toUpperCase() !== String(order.order_currency || 'INR').toUpperCase() ||
          String(order.order_currency || 'INR').toUpperCase() !== 'INR') {
        return new Response(JSON.stringify({ success: false, authorized: false, error: 'Cashfree has not confirmed a matching paid order. No access was restored.' }), { status: 409, headers });
      }
    }
    const accessId = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await env.DB.prepare("UPDATE payment_orders SET order_status = 'PAID', cf_payment_id = ?, payment_method = 'Cashfree Checkout', raw_verification_json = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?").bind(cfData.cf_payment_id ? String(cfData.cf_payment_id) : null, JSON.stringify(cfData), orderId).run();
    await env.DB.prepare(`INSERT INTO customer_video_access (id, customer_phone, customer_email, video_id, order_id, is_revoked) VALUES (?, ?, ?, ?, ?, 0) ON CONFLICT(customer_phone, video_id) DO UPDATE SET order_id = excluded.order_id, is_revoked = 0, updated_at = CURRENT_TIMESTAMP`).bind(accessId, phone, order.customer_email || null, videoId, orderId).run();
    const payload = btoa(JSON.stringify({ p: phone, v: videoId, o: orderId, t: Date.now(), exp: Date.now() + 30 * 24 * 60 * 60 * 1000 }));
    const token = payload + '.' + await createSignature(payload, env.ADMIN_SECRET_TOKEN);
    const responseHeaders = new Headers(headers);
    responseHeaders.set('Set-Cookie', `tanshu_video_${videoId}_access=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
    return new Response(JSON.stringify({ success: true, authorized: true, videoId, customerPhone: phone, sessionToken: token, message: 'Cashfree payment re-verified. Your video access has been restored.' }), { status: 200, headers: responseHeaders });
  } catch (error: any) {
    console.error('Video access restoration failed:', error);
    return new Response(JSON.stringify({ success: false, authorized: false, error: 'Could not restore access right now. Please contact support with your Cashfree order reference.' }), { status: 500, headers });
  }
}
export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204, headers }); }
