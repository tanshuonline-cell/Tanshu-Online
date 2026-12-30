import { PRIVATE_DOCUMENT_GUIDE_TOPICS } from '../../_lib/documentGuideContent';
import { documentGuideJson } from '../../_lib/documentGuidePayment';

// Public, non-sensitive catalogue metadata only. Detailed guidance remains behind
// the existing paid-guide session. This endpoint intentionally exposes no
// descriptions, official document images, or private guidance text.
const ALLOWED_GUIDES = new Set(['address-update', 'father-name-update', 'co-update']);

export async function onRequestGet(): Promise<Response> {
  try {
    const guides = PRIVATE_DOCUMENT_GUIDE_TOPICS
      .filter((guide: any) => ALLOWED_GUIDES.has(String(guide.id)) && guide.enabled !== false)
      .map((guide: any) => ({
        id: String(guide.id),
        title: String(guide.title || ''),
        hindiTitle: String(guide.hindiTitle || ''),
        documents: Array.isArray(guide.documents)
          ? guide.documents
              .filter((document: any) => document && typeof document.id === 'string' && document.id.length <= 80)
              .map((document: any) => ({
                id: String(document.id),
                title: String(document.title || ''),
                hindiTitle: String(document.hindiTitle || ''),
              }))
          : [],
      }));
    return documentGuideJson({ success: true, guides });
  } catch (error) {
    console.error('Public document guide catalogue failed', error);
    return documentGuideJson({ success: false, error: 'Document catalogue is temporarily unavailable.' }, 500);
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204 });
}
