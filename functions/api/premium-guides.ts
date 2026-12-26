// Public, read-only Premium Guides catalogue.
// Paid blog bodies and paid video playback URLs are never returned by this endpoint.
interface Env { DB?: any; }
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
const baseHeaders = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
function headersFor(request: Request): Record<string,string> {
  const origin = request.headers.get('Origin') || '';
  const allowed = /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)
    || origin === 'https://tanshuonline.com' || origin === 'https://www.tanshuonline.com';
  return { ...baseHeaders, ...(allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {}) };
}
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const headers = headersFor(request);
  if (!env.DB) return new Response(JSON.stringify({ success:false, error:'Premium Guides catalogue is temporarily unavailable.' }), { status:503, headers });
  try {
    const { results } = await env.DB.prepare(`SELECT id, slug, title, description, homepage_featured,
      blog_enabled, blog_access_mode, blog_price_paise, blog_content_json,
      audio_enabled, audio_source_type, audio_source_url,
      video_enabled, video_access_mode, video_price_paise, video_title, video_description,
      video_source_type, video_source_url, video_thumbnail_url, updated_at,
      (SELECT COUNT(*) FROM premium_guide_video_lessons l WHERE l.guide_id=premium_guides.id AND l.is_published=1) AS video_lesson_count,
      (SELECT COUNT(*) FROM premium_guide_video_lessons l WHERE l.guide_id=premium_guides.id) AS video_lesson_total
      FROM premium_guides WHERE is_published = 1 ORDER BY homepage_featured DESC, updated_at DESC`).all();
    const guides = (results || []).map((row: any) => {
      const blogFree = row.blog_enabled && row.blog_access_mode === 'free';
      const videoFree = row.video_enabled && row.video_access_mode === 'free';
      let blogContent = null;
      if (blogFree) { try { blogContent = JSON.parse(row.blog_content_json || '{}'); } catch { blogContent = {}; } }
      return {
        id: row.id, slug: row.slug, title: row.title, description: row.description,
        homepage_featured: Boolean(row.homepage_featured),
        blog: row.blog_enabled ? { access: row.blog_access_mode, price: Number(row.blog_price_paise || 0) / 100, content: blogContent } : null,
        audio: row.audio_enabled ? { source_type: row.audio_source_type, source_url: row.audio_source_url } : null,
        video: row.video_enabled ? (VIDEO_COURSES_AVAILABLE ? {
          access: row.video_access_mode, price: Number(row.video_price_paise || 0) / 100,
          title: row.video_title, description: row.video_description,
          thumbnail_url: row.video_thumbnail_url,
          lesson_count: Number(row.video_lesson_count || (Number(row.video_lesson_total||0)===0 && row.video_source_url ? 1 : 0)),
          ...(videoFree ? { source_type: row.video_source_type, source_url: row.video_source_url } : {})
        } : { status: 'coming-soon', thumbnail_url: publicThumbnail(row.video_thumbnail_url) }) : null,
        updated_at: row.updated_at
      };
    });
    return new Response(JSON.stringify({ success:true, guides }), { status:200, headers });
  } catch {
    return new Response(JSON.stringify({ success:false, error:'Unable to load Premium Guides.' }), { status:500, headers });
  }
}
export async function onRequestOptions({ request }: { request: Request }): Promise<Response> {
  const headers = headersFor(request);
  return new Response(null, { status:204, headers: { ...headers, 'Access-Control-Allow-Methods':'GET, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type' } });
}
