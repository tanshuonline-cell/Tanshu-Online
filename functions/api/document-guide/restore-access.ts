import { cashfreeOrdersBase, documentGuideExpiry, documentGuideJson, getDocumentGuideCashfreeSnapshot, normalizeDocumentGuideName, normalizeDocumentGuidePhone, signDocumentGuideSession } from '../../_lib/documentGuidePayment';
interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; ADMIN_SECRET_TOKEN?: string; }
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({})) as any;
    const action = String(body.action || 'list_orders');
    const guideId = String(body.guideId || '');
    const phone = normalizeDocumentGuidePhone(body.customerPhone);
    const name = normalizeDocumentGuideName(body.customerName);
    const orderId = String(body.orderId || '').trim();
    if (!['list_orders', 'restore_by_order'].includes(action) || !['address-update', 'father-name-update', 'co-update'].includes(guideId) || phone.length !== 10 || !name || (action === 'restore_by_order' && (!orderId || orderId.length > 64))) return documentGuideJson({ success: false, error: 'Enter the same customer name and registered 10-digit mobile number, and select the guide.' }, 400);
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || !env.ADMIN_SECRET_TOKEN) return documentGuideJson({ success: false, error: 'Secure payment restoration is temporarily unavailable.' }, 503);
    const normalized = name.toLocaleLowerCase('en-IN');
    const found = await env.DB.prepare(`SELECT * FROM document_guide_payment_orders WHERE customer_phone=? AND guide_id=? AND customer_name_normalized=? ${action === 'restore_by_order' ? 'AND order_id=?' : ''} ORDER BY created_at DESC LIMIT 30`)
      .bind(...(action === 'restore_by_order' ? [phone, guideId, normalized, orderId] : [phone, guideId, normalized])).all();
    if (action === 'restore_by_order' && !(found.results || []).length) return documentGuideJson({ success: false, error: 'No matching order was found for this name, mobile number and guide.' }, 404);
    const orders: any[] = [];
    for (const row of found.results || []) {
      let snapshot: any;
      try { snapshot = await getDocumentGuideCashfreeSnapshot(cashfreeOrdersBase(env), String(row.order_id), env, Number(row.order_amount)); }
      catch { orders.push({ orderId: row.order_id, amount: Number(row.order_amount), status: 'VERIFICATION_UNAVAILABLE', createdAt: row.created_at }); continue; }
      if (snapshot.status === 'PAID_CONFIRMED' && snapshot.successfulPayment) {
        const paidAt = snapshot.successfulPayment.paymentTime || snapshot.order.order_time || new Date().toISOString();
        await env.DB.prepare("UPDATE document_guide_payment_orders SET order_status='PAID', cf_payment_id=?, raw_verification_json=?, paid_at=COALESCE(paid_at, ?), updated_at=CURRENT_TIMESTAMP WHERE order_id=?")
          .bind(snapshot.successfulPayment.cfPaymentId, JSON.stringify({ order: snapshot.order, payment: snapshot.successfulPayment }), paidAt, row.order_id).run();
        const expiresAt = documentGuideExpiry(paidAt);
        if (new Date(expiresAt).getTime() <= Date.now()) {
          orders.push({ orderId: row.order_id, amount: Number(row.order_amount), status: 'ACCESS_EXPIRED', createdAt: row.created_at, paymentAttempts: snapshot.attempts, expiresAt });
          continue;
        }
        await env.DB.prepare(`INSERT INTO customer_document_guide_access (id, customer_phone, customer_name_normalized, guide_id, order_id, expires_at, is_revoked)
          VALUES (?, ?, ?, ?, ?, ?, 0)
          ON CONFLICT(customer_phone, guide_id) DO UPDATE SET customer_name_normalized=excluded.customer_name_normalized, order_id=excluded.order_id, expires_at=excluded.expires_at, is_revoked=0, revocation_reason=NULL, updated_at=CURRENT_TIMESTAMP`)
          .bind('dgacc_' + crypto.randomUUID(), phone, normalized, guideId, row.order_id, expiresAt).run();
        orders.push({ orderId: row.order_id, amount: Number(row.order_amount), status: 'PAID_CONFIRMED', createdAt: row.created_at, paymentAttempts: snapshot.attempts, expiresAt, receipt: { customerName: row.customer_name, customerPhone: phone, orderId: row.order_id, amount: Number(row.order_amount), paymentDate: paidAt, cfPaymentId: snapshot.successfulPayment.cfPaymentId, guideTitle: row.guide_title, accessType: 'One-time payment · 365 days access' } });
      } else {
        orders.push({ orderId: row.order_id, amount: Number(row.order_amount), status: snapshot.status, createdAt: row.created_at, paymentAttempts: snapshot.attempts });
      }
    }
    if (action === 'restore_by_order') {
      const paid = orders.find(item => item.orderId === orderId && item.status === 'PAID_CONFIRMED');
      if (!paid) return documentGuideJson({ success: false, authorized: false, orders, error: 'Cashfree has not confirmed this order as paid. No access was restored.' }, 409);
      const session = await signDocumentGuideSession(phone, guideId, env.ADMIN_SECRET_TOKEN || '');
      const response = documentGuideJson({ success: true, authorized: true, guideId, receipt: paid.receipt, message: 'Cashfree payment re-verified and 365-day guide access restored.' });
      response.headers.append('Set-Cookie', `tanshu_document_guide_${guideId}_access=${session}; Path=/api/document-guide; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);
      return response;
    }
    return documentGuideJson({ success: true, orders });
  } catch (error) {
    console.error('Document guide restore failed', error);
    return documentGuideJson({ success: false, error: 'Could not check previous payments right now. No access was changed.' }, 502);
  }
}
export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
