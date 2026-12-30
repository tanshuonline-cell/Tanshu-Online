import { cashfreeOrdersBase, documentGuideExpiry, documentGuideJson, getDocumentGuideCashfreeSnapshot, normalizeDocumentGuideName, normalizeDocumentGuidePhone, signDocumentGuideSession } from '../../_lib/documentGuidePayment';
interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; ADMIN_SECRET_TOKEN?: string; }
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({})) as any;
    const orderId = String(body.orderId || '').trim();
    const phone = normalizeDocumentGuidePhone(body.customerPhone);
    const name = normalizeDocumentGuideName(body.customerName);
    if (!orderId || orderId.length > 64 || phone.length !== 10 || !name) return documentGuideJson({ success: false, error: 'Order reference, customer name and registered 10-digit mobile number are required.' }, 400);
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || !env.ADMIN_SECRET_TOKEN) return documentGuideJson({ success: false, error: 'Payment verification is temporarily unavailable.' }, 503);
    const order = await env.DB.prepare('SELECT * FROM document_guide_payment_orders WHERE order_id=?').bind(orderId).first();
    if (!order || String(order.customer_phone) !== phone || String(order.customer_name_normalized) !== name.toLocaleLowerCase('en-IN')) return documentGuideJson({ success: false, error: 'Order reference, customer name or registered mobile number does not match.' }, 403);
    const snapshot = await getDocumentGuideCashfreeSnapshot(cashfreeOrdersBase(env), orderId, env, Number(order.order_amount));
    if (snapshot.status !== 'PAID_CONFIRMED' || !snapshot.successfulPayment) return documentGuideJson({ success: false, paid: false, status: snapshot.status, error: 'Cashfree has not confirmed a matching successful payment. Guide access remains locked.' }, 409);
    const payment = snapshot.successfulPayment;
    const paidAt = payment.paymentTime || snapshot.order.order_time || new Date().toISOString();
    await env.DB.prepare("UPDATE document_guide_payment_orders SET order_status='PAID', cf_payment_id=?, payment_method=?, raw_verification_json=?, paid_at=COALESCE(paid_at, ?), updated_at=CURRENT_TIMESTAMP WHERE order_id=?")
      .bind(payment.cfPaymentId, String(snapshot.order.payment_method || 'Cashfree'), JSON.stringify({ order: snapshot.order, payment }), paidAt, orderId).run();
    const expiresAt = documentGuideExpiry(paidAt);
    await env.DB.prepare(`INSERT INTO customer_document_guide_access (id, customer_phone, customer_name_normalized, guide_id, order_id, expires_at, is_revoked)
      VALUES (?, ?, ?, ?, ?, ?, 0)
      ON CONFLICT(customer_phone, guide_id) DO UPDATE SET customer_name_normalized=excluded.customer_name_normalized, order_id=excluded.order_id, expires_at=excluded.expires_at, is_revoked=0, revocation_reason=NULL, updated_at=CURRENT_TIMESTAMP`)
      .bind('dgacc_' + crypto.randomUUID(), phone, name.toLocaleLowerCase('en-IN'), order.guide_id, orderId, expiresAt).run();
    const session = await signDocumentGuideSession(phone, String(order.guide_id), env.ADMIN_SECRET_TOKEN || '');
    const response = documentGuideJson({ success: true, paid: true, accessGranted: true, guideId: order.guide_id, guideTitle: order.guide_title, receipt: { customerName: order.customer_name, customerPhone: phone, orderId, amount: Number(order.order_amount), paymentDate: paidAt, cfPaymentId: payment.cfPaymentId, guideTitle: order.guide_title, accessType: 'One-time payment · 365 days access' } });
    response.headers.append('Set-Cookie', `tanshu_document_guide_${order.guide_id}_access=${session}; Path=/api/document-guide; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);
    return response;
  } catch (error) {
    console.error('Document guide payment verification failed', error);
    return documentGuideJson({ success: false, error: 'Payment could not be verified right now. Access remains locked; use Restore Payment later.' }, 502);
  }
}
export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
