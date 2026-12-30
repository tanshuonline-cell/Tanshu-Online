import {
  documentOrderJson,
  getDocumentOrderCustomer,
  makeDocumentOrderWhatsAppUrl,
  verifyPaidDocumentOrder,
} from '../../_lib/documentGuideDocumentPayment';

interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; }

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({})) as any;
    const orderId = String(body.orderId || '').trim();
    const customer = getDocumentOrderCustomer(body);
    if (!orderId || orderId.length > 64 || customer.customerPhone.length !== 10 || customer.customerName.length < 2) {
      return documentOrderJson({ success: false, error: 'Order reference, customer name and 10-digit mobile number are required.' }, 400);
    }
    const checked = await verifyPaidDocumentOrder(env, orderId, customer.customerName, customer.customerPhone);
    if (checked.response) return checked.response;
    return documentOrderJson({
      success: true,
      paid: true,
      orderId,
      amount: Number(checked.order.order_amount),
      orderType: checked.order.order_type,
      documentTitle: checked.order.document_title,
      whatsappUrl: makeDocumentOrderWhatsAppUrl(checked.order),
      message: 'Cashfree payment verified. You can now continue on WhatsApp.',
    });
  } catch (error) {
    console.error('Per-document payment verification failed', error);
    return documentOrderJson({ success: false, error: 'Could not verify this payment. WhatsApp delivery remains locked.' }, 500);
  }
}

export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
