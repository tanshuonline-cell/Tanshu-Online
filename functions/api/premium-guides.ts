import { cashfreeConfigured, type CashfreeEnv } from './csp/_cashfree';
// Public, read-only Premium Guides catalogue.
// Paid blog bodies and paid video playback URLs are never returned by this endpoint.
interface Env extends CashfreeEnv { DB?: any; PREMIUM_GUIDES_DB?: any; ADMIN_SECRET_TOKEN?: string; }
// Keep paid video courses unavailable until the real customer-ready lessons are approved.
const VIDEO_COURSES_AVAILABLE = false;
// Only the admin-supplied thumbnail image is exposed while the course is disabled.
// Video source URLs, titles, descriptions, lesson counts and payment data remain private.
function publicThumbnail(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch { return null; }
}
async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
async function isValidPreviewToken(token: string, env: Env): Promise<boolean> {
  const secret = env.ADMIN_SECRET_TOKEN || '';
  if (!secret || !token) return false;
  const [rawExpiry, suppliedSignature, extra] = token.split('.');
  const expiry = Number(rawExpiry);
  if (extra || !Number.isSafeInteger(expiry) || expiry <= Date.now() || expiry > Date.now() + 15 * 60 * 1000 || !suppliedSignature) return false;
  try { return await hmac('media-preview:' + rawExpiry, secret) === suppliedSignature; }
  catch { return false; }
}
const baseHeaders = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
function headersFor(request: Request): Record<string,string> {
  const origin = request.headers.get('Origin') || '';
  const allowed = /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)
    || origin === 'https://tanshuonline.com' || origin === 'https://www.tanshuonline.com';
  return { ...baseHeaders, ...(allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {}) };
}
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const headers = headersFor(request);
  const db = env.DB;
  const catalogueDb = env.PREMIUM_GUIDES_DB;
  if (!db || !catalogueDb) return new Response(JSON.stringify({ success:false, error:'Premium Guides payment database or catalogue is temporarily unavailable.' }), { status:503, headers });
  try {
    const url = new URL(request.url);
    const previewRequested = url.searchParams.get('preview') === '1';
    const previewMode = previewRequested && await isValidPreviewToken(url.searchParams.get('previewToken') || '', env);
    const guideThumbnails: Record<string,string> = {};
    let brandDp: string | null = null;
    try {
      // Media Studio assets live in the main Tanshu Online DB, not the
      // dedicated Premium Guides catalogue DB.
      const { results: mediaRows } = await db.prepare(
        "SELECT asset_key, draft_json, published_json FROM site_media_assets WHERE asset_key LIKE 'premium-guide:%'"
      ).all();
      for (const mediaRow of mediaRows || []) {
        const raw = previewMode ? mediaRow.draft_json : mediaRow.published_json;
        if (!raw) continue;
        try {
          const value = JSON.parse(raw);
          const image = publicThumbnail(value?.imageUrl);
          if (!image) continue;
          if (mediaRow.asset_key === 'premium-guide:brand-dp') brandDp = image;
          else if (String(mediaRow.asset_key).startsWith('premium-guide:')) {
            const guideId = String(mediaRow.asset_key).slice('premium-guide:'.length);
            if (/^[a-z0-9-]{1,120}$/.test(guideId)) guideThumbnails[guideId] = image;
          }
        } catch { /* Ignore one malformed media row; keep other published assets available. */ }
      }
    } catch { /* Keep the public catalogue available if optional media storage is unavailable. */ }
    const { results } = await catalogueDb.prepare(`SELECT id, slug, title, description, homepage_featured,
      blog_enabled, blog_access_mode, blog_price_paise, blog_content_json,
      video_enabled, video_access_mode, video_price_paise, video_title, video_description,
      video_source_type, video_source_url, video_thumbnail_url, updated_at
      FROM premium_guides WHERE is_published = 1 ORDER BY homepage_featured DESC, updated_at DESC`).all();
    let checkoutSchemaReady = false;
    try { await db.prepare('SELECT customer_name, terms_policy_version, refund_policy_version FROM premium_guide_package_orders LIMIT 1').first(); checkoutSchemaReady = true; }
    catch { checkoutSchemaReady = false; }
    const checkoutReady = checkoutSchemaReady && cashfreeConfigured(env) && Boolean(String(env.ADMIN_SECRET_TOKEN || '').trim() && !String(env.ADMIN_SECRET_TOKEN || '').includes('YOUR_'));
    const guides = (results || []).map((row: any) => {
      const blogFree = row.blog_enabled && row.blog_access_mode === 'free';
      const videoFree = row.video_enabled && row.video_access_mode === 'free';
      let blogContent = null;
      if (blogFree) { try { blogContent = JSON.parse(row.blog_content_json || '{}'); } catch { blogContent = {}; } }
      return {
        id: row.id, slug: row.slug, title: row.title, description: row.description,
        homepage_featured: Boolean(row.homepage_featured),
        blog: row.blog_enabled ? { access: row.blog_access_mode, price: Number(row.blog_price_paise || 0) / 100, content: blogContent } : null,
        video: row.video_enabled ? (VIDEO_COURSES_AVAILABLE ? {
          access: row.video_access_mode, price: Number(row.video_price_paise || 0) / 100,
          title: row.video_title, description: row.video_description,
          thumbnail_url: row.video_thumbnail_url,
          lesson_count: Number(row.video_lesson_count || (Number(row.video_lesson_total||0)===0 && row.video_source_url ? 1 : 0)),
          ...(videoFree ? { source_type: row.video_source_type, source_url: row.video_source_url } : {})
        } : { status: 'coming-soon', thumbnail_url: guideThumbnails[row.slug] || guideThumbnails[row.id] || publicThumbnail(row.video_thumbnail_url) }) : null,
        updated_at: row.updated_at
      };
    });
    return new Response(JSON.stringify({ success:true, guides, brand_dp: brandDp, guide_thumbnails: guideThumbnails, previewMode, checkout_schema_ready: checkoutSchemaReady, checkout_ready: checkoutReady }), { status:200, headers });
  } catch {
    return new Response(JSON.stringify({ success:false, error:'Unable to load Premium Guides.' }), { status:500, headers });
  }
}
export async function onRequestOptions({ request }: { request: Request }): Promise<Response> {
  const headers = headersFor(request);
  return new Response(null, { status:204, headers: { ...headers, 'Access-Control-Allow-Methods':'GET, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type' } });
}
