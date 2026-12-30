import {
  cashfreeOrdersBase,
  getDocumentGuideCashfreeSnapshot,
} from '../../_lib/documentGuidePayment';
import {
  DOCUMENT_GUIDE_DOCUMENT_PRICES,
  findPublicDocument,
  getDocumentOrderCustomer,
  documentOrderJson,
  makeDocumentOrderWhatsAppUrl,
  verifyPaidDocumentOrder,
  type DocumentGuideOrderType,
} from '../../_lib/documentGuideDocumentPayment';

interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; }

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({})) as any;
    const guideId = String(body.guideId || '');
    const documentId = String(body.documentId || '');
    const orderType = String(body.orderType || '') as DocumentGuideOrderType;
    const document = findPublicDocument(guideId, documentId);
    const customer = getDocumentOrderCustomer(body);
    const amount = DOCUMENT_GUIDE_DOCUMENT_PRICES[orderType];
    if (!document || !amount || customer.customerName.length < 2 || customer.customerName.length > 100 || customer.customerPhone.length !== 10 ||
        body.informationalPurposeAccepted !== true || body.termsAccepted !== true || body.refundPolicyAccepted !== true) {
      return documentOrderJson({ success: false, error: 'Valid document, customer name, 10-digit mobile number and all required declarations are needed.' }, 400);
    }
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY) {
      return documentOrderJson({ success: false, error: 'Per-document checkout is temporarily unavailable.' }, 503);
    }

    const previous = await env.DB.prepare(`SELECT * FROM document_guide_document_payment_orders
      WHERE customer_phone=? AND customer_name_normalized=? AND guide_id=? AND document_id=? AND order_type=?
      ORDER BY created_at DESC`)
      .bind(customer.customerPhone, customer.normalizedName, guideId, documentId, orderType).all();
    const base = cashfreeOrdersBase(env);
    for (const row of previous.results || []) {
      if (String(row.customer_name_normalized || '') !== customer.normalizedName) {
        return documentOrderJson({ success: false, recoveryRequired: true, orderId: row.order_id, error: 'A previous order exists for this mobile number. Enter the same customer name and restore/check it before paying again.' }, 409);
      }
      if (row.order_status === 'PAID') {
        const checked = await verifyPaidDocumentOrder(env, String(row.order_id), customer.customerName, customer.customerPhone);
        if (checked.response) return checked.response;
        return documentOrderJson({ success: true, alreadyPaid: true, orderId: row.order_id, whatsappUrl: makeDocumentOrderWhatsAppUrl(checked.order), message: 'Previous verified payment found. No new charge was created.' });
      }
      if (row.order_status !== 'PENDING') continue;
      let snapshot: any;
      try { snapshot = await getDocumentGuideCashfreeSnapshot(base, String(row.order_id), env, Number(row.order_amount)); }
      catch {
        return documentOrderJson({ success: false, recoveryRequired: true, orderId: row.order_id, error: 'Previous Cashfree order could not be verified. No new payment was created.' }, 409);
      }
      if (snapshot.status === 'PAID_CONFIRMED') {
        const checked = await verifyPaidDocumentOrder(env, String(row.order_id), customer.customerName, customer.customerPhone);
        if (checked.response) return checked.response;
        return documentOrderJson({ success: true, alreadyPaid: true, orderId: row.order_id, whatsappUrl: makeDocumentOrderWhatsAppUrl(checked.order), message: 'Previous verified payment found. No new charge was created.' });
      }
      if (snapshot.status === 'ACTIVE' && row.payment_session_id) {
        return documentOrderJson({ success: true, orderId: row.order_id, paymentSessionId: row.payment_session_id, amount: Number(row.order_amount), resumed: true, environment: env.CASHFREE_ENVIRONMENT === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX' });
      }
      if (['EXPIRED', 'TERMINATED'].includes(snapshot.status)) {
        await env.DB.prepare('UPDATE document_guide_document_payment_orders SET order_status=?, updated_at=CURRENT_TIMESTAMP WHERE order_id=?')
          .bind(snapshot.status, row.order_id).run();
        continue;
      }
      return documentOrderJson({ success: false, recoveryRequired: true, orderId: row.order_id, previousStatus: snapshot.status, error: 'Previous order is not conclusively closed. No new Cashfree order was created.' }, 409);
    }

    const orderId = 'TANSHU_DGD_' + Date.now() + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
    try {
      await env.DB.prepare(`INSERT INTO document_guide_document_payment_orders
        (order_id, guide_id, document_id, document_title, order_type, order_amount, order_currency,
         guide_title, customer_name, customer_name_normalized, customer_phone, customer_email, order_status)
        VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, 'PENDING')`)
        .bind(orderId, document.guideId, document.documentId, document.documentTitle, orderType, amount,
          document.guideTitle, customer.customerName, customer.normalizedName, customer.customerPhone,
          customer.customerEmail || null).run();
    } catch (error) {
      console.error('Per-document order reservation failed', error);
      return documentOrderJson({ success: false, recoveryRequired: true, error: 'Another order may already be starting. Check payment recovery before retrying.' }, 409);
    }

    const origin = new URL(request.url).origin;
    const customerDigest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(customer.customerPhone + '|' + customer.normalizedName));
    const customerKey = Array.from(new Uint8Array(customerDigest)).slice(0, 8).map((value) => value.toString(16).padStart(2, '0')).join('');
    const payload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: 'dgd_' + customer.customerPhone + '_' + customerKey,
        customer_phone: customer.customerPhone,
        customer_name: customer.customerName,
        ...(customer.customerEmail ? { customer_email: customer.customerEmail } : {}),
      },
      order_meta: { return_url: origin + '/document-library?topic=' + encodeURIComponent(guideId) + '&document_order_id={order_id}&document_id=' + encodeURIComponent(documentId) + '&order_type=' + encodeURIComponent(orderType) + '&payment_status=check' },
      order_note: (orderType === 'DEMO' ? '₹10 demo sample only. ' : '₹149 lawful custom assistance. ') + document.documentTitle,
    };
    let response: Response;
    try {
      response = await fetch(base.replace(/\/$/, ''), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Per-document Cashfree create-order outcome uncertain', error);
      return documentOrderJson({ success: false, recoveryRequired: true, orderId, error: 'Cashfree response was not received. This order is reserved to prevent duplicate charges; use Restore Payment before retrying.' }, 503);
    }
    const cf = await response.json().catch(() => ({})) as any;
    if (!response.ok || !cf.payment_session_id) {
      console.error('Per-document Cashfree order response unavailable', { orderId, status: response.status });
      return documentOrderJson({ success: false, recoveryRequired: true, orderId, error: 'Cashfree session was not confirmed. Do not create another payment; restore/check this order first.' }, 503);
    }
    await env.DB.prepare(`UPDATE document_guide_document_payment_orders
      SET payment_session_id=?, cf_order_id=?, updated_at=CURRENT_TIMESTAMP
      WHERE order_id=? AND order_status='PENDING'`)
      .bind(cf.payment_session_id, cf.cf_order_id ? String(cf.cf_order_id) : null, orderId).run();
    return documentOrderJson({ success: true, orderId, paymentSessionId: cf.payment_session_id, amount, orderType, documentTitle: document.documentTitle, environment: env.CASHFREE_ENVIRONMENT === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX' });
  } catch (error) {
    console.error('Per-document create-order failed', error);
    return documentOrderJson({ success: false, error: 'Could not start this document order safely.' }, 500);
  }
}

export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
