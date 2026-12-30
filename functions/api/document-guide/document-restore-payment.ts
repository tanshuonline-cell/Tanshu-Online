import {
  documentOrderJson,
  getDocumentOrderCustomer,
  makeDocumentOrderWhatsAppUrl,
  verifyPaidDocumentOrder,
} from '../../_lib/documentGuideDocumentPayment';

interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; }

// Restore never grants access from the local order status alone. It queries Cashfree
// again and returns the WhatsApp continuation only after a matching INR payment is confirmed.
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
      restored: true,
      paid: true,
      orderId,
      amount: Number(checked.order.order_amount),
      orderType: checked.order.order_type,
      documentTitle: checked.order.document_title,
      whatsappUrl: makeDocumentOrderWhatsAppUrl(checked.order),
      message: 'Previous Cashfree payment re-verified. No new charge was created.',
    });
  } catch (error) {
    console.error('Per-document payment restoration failed', error);
    return documentOrderJson({ success: false, error: 'Could not restore this order. No WhatsApp handoff was opened.' }, 500);
  }
}

export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
