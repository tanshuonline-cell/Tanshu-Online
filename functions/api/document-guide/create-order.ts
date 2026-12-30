import { DOCUMENT_GUIDE_CATALOG, cashfreeOrdersBase, documentGuideJson, getDocumentGuideCashfreeSnapshot, terminateDocumentGuideOrder, normalizeDocumentGuideName, normalizeDocumentGuidePhone, type DocumentGuideId } from '../../_lib/documentGuidePayment';

interface Env { DB?: any; CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string; CASHFREE_ENVIRONMENT?: string; ADMIN_SECRET_TOKEN?: string; }

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const body = await request.json().catch(() => ({})) as any;
    const guideId = String(body.guideId || '') as DocumentGuideId;
    const guide = DOCUMENT_GUIDE_CATALOG[guideId];
    const customerName = normalizeDocumentGuideName(body.customerName);
    const normalizedName = customerName.toLocaleLowerCase('en-IN');
    const phone = normalizeDocumentGuidePhone(body.customerPhone);
    const email = String(body.customerEmail || '').trim();
    if (!guide || !customerName || customerName.length > 100 || phone.length !== 10 || body.informationalPurposeAccepted !== true || body.termsAccepted !== true || body.refundPolicyAccepted !== true) {
      return documentGuideJson({ success: false, error: 'Select a valid guide and accept the informational-purpose declaration, Terms and Refund Policy. Enter your name and 10-digit mobile number.' }, 400);
    }
    if (!env.DB || !env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || !env.ADMIN_SECRET_TOKEN) return documentGuideJson({ success: false, error: 'Secure document-guide checkout is temporarily unavailable. Please try again later.' }, 503);

    const existingAccess = await env.DB.prepare(
      'SELECT order_id FROM customer_document_guide_access WHERE customer_phone = ? AND guide_id = ? AND is_revoked = 0 LIMIT 1'
    ).bind(phone, guideId).first();
    if (existingAccess?.order_id) return documentGuideJson({ success: false, alreadyPurchased: true, orderId: existingAccess.order_id, error: 'Lifetime access already exists for this guide. Restore it instead of paying again.' }, 409);

    const previous = await env.DB.prepare(
      'SELECT order_id, customer_name_normalized, order_amount, order_status FROM document_guide_payment_orders WHERE customer_phone = ? AND guide_id = ? ORDER BY created_at DESC'
    ).bind(phone, guideId).all();
    const base = cashfreeOrdersBase(env);
    for (const row of previous.results || []) {
      if (String(row.customer_name_normalized || '') !== normalizedName) {
        return documentGuideJson({ success: false, recoveryRequired: true, error: 'A previous attempt exists for this mobile number. Enter the same customer name and check/restore its status before paying again.' }, 409);
      }
      if (row.order_status === 'FAILED') continue;
      let snapshot: any;
      try { snapshot = await getDocumentGuideCashfreeSnapshot(base, String(row.order_id), env, Number(row.order_amount)); }
      catch { return documentGuideJson({ success: false, recoveryRequired: true, orderId: row.order_id, error: 'A previous order could not be verified with Cashfree. No new payment was created.' }, 409); }
      if (snapshot.status === 'ORDER_NOT_FOUND') {
        await env.DB.prepare("UPDATE document_guide_payment_orders SET order_status='FAILED', updated_at=CURRENT_TIMESTAMP WHERE order_id=?").bind(row.order_id).run();
        continue;
      }
      if (snapshot.status === 'PAID_CONFIRMED') {
        await env.DB.prepare("UPDATE document_guide_payment_orders SET order_status='PAID', cf_payment_id=?, paid_at=COALESCE(paid_at, ?), updated_at=CURRENT_TIMESTAMP WHERE order_id=?")
          .bind(snapshot.successfulPayment?.cfPaymentId || null, snapshot.successfulPayment?.paymentTime || new Date().toISOString(), row.order_id).run();
        return documentGuideJson({ success: false, alreadyPurchased: true, recoveryRequired: true, orderId: row.order_id, error: 'Cashfree confirms a previous successful payment. Restore access; do not pay again.' }, 409);
      }
      let finalStatus = snapshot.status;
      if (['ACTIVE', 'TERMINAL_ATTEMPTS_ACTIVE'].includes(snapshot.status)) {
        const terminated = await terminateDocumentGuideOrder(base, String(row.order_id), env);
        if (terminated === 'PAID') return documentGuideJson({ success: false, alreadyPurchased: true, recoveryRequired: true, orderId: row.order_id, error: 'Cashfree reports this previous order as paid. Restore it; no new payment was created.' }, 409);
        if (terminated !== 'TERMINATED') return documentGuideJson({ success: false, recoveryRequired: true, orderId: row.order_id, error: 'Cashfree has not confirmed the earlier order is closed. No new payment was created; try restore/check again shortly.' }, 409);
        finalStatus = 'TERMINATED';
      }
      if (!['EXPIRED', 'TERMINATED'].includes(finalStatus)) {
        return documentGuideJson({ success: false, recoveryRequired: true, orderId: row.order_id, previousStatus: finalStatus, error: 'A previous payment is pending or not conclusively closed. No new payment was created. Check/restore this order first.' }, 409);
      }
      await env.DB.prepare('UPDATE document_guide_payment_orders SET order_status=?, updated_at=CURRENT_TIMESTAMP WHERE order_id=?')
        .bind(finalStatus, row.order_id).run();
    }

    // Reserve the customer+guide pair in D1 BEFORE creating a Cashfree order.
    // A partial unique index permits only one PENDING order per customer and guide,
    // closing the simultaneous-click / parallel-request duplicate-charge race.
    const orderId = 'TANSHU_DG_' + Date.now() + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
    try {
      await env.DB.prepare(`INSERT INTO document_guide_payment_orders
        (order_id, guide_id, guide_title, order_amount, order_currency, customer_name, customer_name_normalized, customer_phone, customer_email, order_status)
        VALUES (?, ?, ?, ?, 'INR', ?, ?, ?, ?, 'PENDING')`)
        .bind(orderId, guideId, guide.title, guide.amount, customerName, normalizedName, phone, email || null).run();
    } catch (error) {
      console.error('Document guide order reservation failed', error);
      return documentGuideJson({ success: false, recoveryRequired: true, error: 'Another payment attempt may already be starting for this guide. Check Restore Payment before retrying; no second Cashfree order was requested.' }, 409);
    }

    const origin = new URL(request.url).origin;
    const payload = {
      order_id: orderId,
      order_amount: guide.amount,
      order_currency: 'INR',
      customer_details: { customer_id: 'dg_' + phone, customer_phone: phone, customer_name: customerName, ...(email ? { customer_email: email } : {}) },
      order_meta: { return_url: origin + '/document-library?topic=' + encodeURIComponent(guideId) + '&document_guide_order_id={order_id}&payment_status=check' },
      order_note: 'Tanshu Online informational document guidance access. Lifetime access to ' + guide.title + '.',
    };

    let response: Response;
    try {
      response = await fetch(base.replace(/\/$/, ''), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Cashfree create-order request outcome is uncertain', error);
      // Keep the D1 reservation PENDING. A retry must re-check this exact Cashfree order
      // before it can ever create another one.
      return documentGuideJson({ success: false, recoveryRequired: true, orderId, error: 'Cashfree का response नहीं मिला। Duplicate charge रोकने के लिए नया order नहीं बनाया गया; थोड़ी देर बाद Restore Payment से status जाँचें।' }, 503);
    }
    const cf = await response.json().catch(() => ({})) as any;
    if (!response.ok || !cf.payment_session_id) {
      // A non-2xx response or missing session ID is not proof that Cashfree did
      // not create the order. Keep the reservation PENDING. The next attempt
      // must first query this exact order; only a confirmed Cashfree 404 can
      // safely close it and permit a fresh order.
      console.error('Cashfree create-order did not return a usable session; reservation retained', {
        orderId, httpStatus: response.status, responseMessage: cf.message || null,
      });
      return documentGuideJson({
        success: false,
        recoveryRequired: true,
        orderId,
        error: 'Cashfree से payment session की पुष्टि नहीं मिली। Duplicate charge रोकने के लिए यह order सुरक्षित रखा गया है। थोड़ी देर बाद Restore Payment से status जाँचें; अभी नया payment न बनाएँ।',
      }, 503);
    }

    try {
      await env.DB.prepare("UPDATE document_guide_payment_orders SET payment_session_id=?, cf_order_id=?, updated_at=CURRENT_TIMESTAMP WHERE order_id=? AND order_status='PENDING'")
        .bind(cf.payment_session_id, cf.cf_order_id ? String(cf.cf_order_id) : null, orderId).run();
    } catch (error) {
      console.error('Document guide payment session persistence failed', error);
      const terminated = await terminateDocumentGuideOrder(base, orderId, env);
      return documentGuideJson({ success: false, recoveryRequired: true, orderId, error: terminated === 'TERMINATED' ? 'Payment session save नहीं हो पाया और Cashfree order बंद कर दिया गया। कृपया दोबारा प्रयास करें।' : 'Payment session save नहीं हो पाया और Cashfree closure अभी confirmed नहीं है। नया payment शुरू न करें; support को order reference दें।' }, 503);
    }
    return documentGuideJson({ success: true, orderId, paymentSessionId: cf.payment_session_id, amount: guide.amount, title: guide.title, environment: env.CASHFREE_ENVIRONMENT === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX' });
  } catch (error) {
    console.error('Document guide create-order failed', error);
    return documentGuideJson({ success: false, error: 'Could not start checkout safely. Please try again.' }, 500);
  }
}
