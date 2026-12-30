import { PRIVATE_DOCUMENT_GUIDE_TOPICS } from '../../_lib/documentGuideContent';
import { documentGuideJson, verifyDocumentGuideSession } from '../../_lib/documentGuidePayment';
interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const guideId = new URL(request.url).searchParams.get('guideId') || '';
    if (!['address-update', 'father-name-update', 'co-update'].includes(guideId)) return documentGuideJson({ success: false, error: 'Unknown guide.' }, 404);
    if (!env.DB || !env.ADMIN_SECRET_TOKEN) return documentGuideJson({ success: false, error: 'Secure guide access is temporarily unavailable.' }, 503);
    const cookieName = 'tanshu_document_guide_' + guideId + '_access';
    const cookie = request.headers.get('Cookie') || '';
    const token = cookie.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1) || '';
    const phone = await verifyDocumentGuideSession(token, env.ADMIN_SECRET_TOKEN, guideId);
    if (!phone) return documentGuideJson({ success: false, authorized: false, error: 'A verified purchase with active 365-day access is required to view the full guide.' }, 401);
    const access = await env.DB.prepare(`SELECT a.order_id FROM customer_document_guide_access a
      INNER JOIN document_guide_payment_orders o ON o.order_id=a.order_id
      WHERE a.customer_phone=? AND a.guide_id=? AND a.is_revoked=0 AND a.expires_at > CURRENT_TIMESTAMP AND o.order_status='PAID' LIMIT 1`)
      .bind(phone, guideId).first();
    if (!access?.order_id) return documentGuideJson({ success: false, authorized: false, error: 'No active verified 365-day access was found.' }, 403);
    const topic = PRIVATE_DOCUMENT_GUIDE_TOPICS.find((item: any) => item.id === guideId && item.enabled !== false);
    if (!topic) return documentGuideJson({ success: false, error: 'Guide content is temporarily unavailable.' }, 404);
    return documentGuideJson({ success: true, authorized: true, guide: topic });
  } catch (error) {
    console.error('Protected document guide content request failed', error);
    return documentGuideJson({ success: false, error: 'Could not load the protected guide. Please try again.' }, 500);
  }
}
export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204 }); }
