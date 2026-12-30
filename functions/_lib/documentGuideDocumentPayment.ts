import { PRIVATE_DOCUMENT_GUIDE_TOPICS } from './documentGuideContent';
import {
  cashfreeOrdersBase,
  documentGuideJson,
  getDocumentGuideCashfreeSnapshot,
  normalizeDocumentGuideName,
  normalizeDocumentGuidePhone,
} from './documentGuidePayment';

export type DocumentGuideOrderType = 'DEMO' | 'CUSTOM_ASSISTANCE';
export const DOCUMENT_GUIDE_DOCUMENT_PRICES: Record<DocumentGuideOrderType, number> = {
  DEMO: 10,
  CUSTOM_ASSISTANCE: 149,
};
export const DOCUMENT_GUIDE_WHATSAPP_NUMBER = '919360714846';

export function findPublicDocument(guideId: string, documentId: string) {
  const guide = PRIVATE_DOCUMENT_GUIDE_TOPICS.find((item: any) => item.id === guideId && item.enabled !== false);
  const document = guide?.documents?.find((item: any) => item.id === documentId);
  if (!guide || !document) return null;
  return {
    guideId: String(guide.id),
    guideTitle: String(guide.title || ''),
    documentId: String(document.id),
    documentTitle: String(document.title || ''),
    hindiDocumentTitle: String(document.hindiTitle || ''),
  };
}

export function documentOrderJson(data: unknown, status = 200) {
  return documentGuideJson(data, status);
}

export function getDocumentOrderCustomer(body: any) {
  const customerName = normalizeDocumentGuideName(body?.customerName);
  const customerPhone = normalizeDocumentGuidePhone(body?.customerPhone);
  const customerEmail = String(body?.customerEmail || '').trim().slice(0, 160);
  return { customerName, normalizedName: customerName.toLocaleLowerCase('en-IN'), customerPhone, customerEmail };
}

export async function verifyPaidDocumentOrder(env: any, orderId: string, customerName: string, customerPhone: string) {
  if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY) {
    return { response: documentOrderJson({ success: false, error: 'Payment verification is temporarily unavailable.' }, 503) };
  }
  const order = await env.DB.prepare('SELECT * FROM document_guide_document_payment_orders WHERE order_id=?').bind(orderId).first();
  if (!order || String(order.customer_phone) !== customerPhone || String(order.customer_name_normalized) !== customerName.toLocaleLowerCase('en-IN')) {
    return { response: documentOrderJson({ success: false, error: 'Order reference, customer name or mobile number does not match.' }, 403) };
  }
  const snapshot = await getDocumentGuideCashfreeSnapshot(cashfreeOrdersBase(env), orderId, env, Number(order.order_amount));
  if (snapshot.status !== 'PAID_CONFIRMED' || !snapshot.successfulPayment) {
    return { response: documentOrderJson({ success: false, paid: false, status: snapshot.status, error: 'Cashfree has not confirmed this payment. WhatsApp delivery remains locked.' }, 409) };
  }
  const payment = snapshot.successfulPayment;
  await env.DB.prepare(`UPDATE document_guide_document_payment_orders
    SET order_status='PAID', cf_payment_id=?, payment_method=?, raw_verification_json=?,
        paid_at=COALESCE(paid_at, ?), updated_at=CURRENT_TIMESTAMP
    WHERE order_id=?`)
    .bind(payment.cfPaymentId || null, snapshot.order?.payment_method || null, JSON.stringify({ status: snapshot.status, payment }), payment.paymentTime || new Date().toISOString(), orderId).run();
  const refreshed = await env.DB.prepare('SELECT * FROM document_guide_document_payment_orders WHERE order_id=?').bind(orderId).first();
  return { order: refreshed, response: null };
}

export function makeDocumentOrderWhatsAppUrl(order: any) {
  const typeText = order.order_type === 'DEMO'
    ? '₹10 DEMO SAMPLE ONLY (fictional/sample layout; not an official government document)'
    : '₹149 CUSTOM ASSISTANCE (lawful document-preparation assistance; not government-issued)';
  const message = [
    'Namaste Tanshu Online,',
    'My Cashfree payment is verified. Please process this document order.',
    'Customer: ' + String(order.customer_name || ''),
    'Mobile: ' + String(order.customer_phone || ''),
    'Guide: ' + String(order.guide_title || ''),
    'Document: ' + String(order.document_title || ''),
    'Order type: ' + typeText,
    'Order reference: ' + String(order.order_id || ''),
    'Paid amount: ₹' + String(order.order_amount || ''),
    'Please contact me on WhatsApp for the next steps.',
  ].join('\n');
  return 'https://wa.me/' + DOCUMENT_GUIDE_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
}
