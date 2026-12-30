interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; CONTACT_SESSION_SECRET?: string; CSP_SESSION_SECRET?: string; }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env) {
  if (!env.ADMIN_SECRET_TOKEN) return false;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig || await hmac(payload, env.ADMIN_SECRET_TOKEN) !== sig) return false;
    const data = JSON.parse(atob(payload));
    return Boolean(data.exp) && data.exp > Date.now() && data.role === 'superadmin';
  } catch { return false; }
}
async function memberId(request: Request, env: Env): Promise<string | null> {
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
  if (!match || !secret || !env.DB) return null;
  try {
    const [payload, supplied] = decodeURIComponent(match[1]).split('.');
    const expected = await hmac(payload, secret);
    if (!payload || !supplied || expected !== supplied) return null;
    const data = JSON.parse(atob(payload));
    if (!data.memberId || !data.exp || data.exp < Date.now()) return null;
    const member = await env.DB.prepare('SELECT id, email, status FROM website_members WHERE id = ?').bind(data.memberId).first();
    return member?.status === 'active' && String(member.email).toLowerCase() === String(data.email).toLowerCase() ? String(member.id) : null;
  } catch { return null; }
}
function validYouTubeUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (['youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
      else if (/^\/(embed|shorts)\//.test(url.pathname)) id = url.pathname.split('/')[2] || '';
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id);
  } catch { return false; }
}
function validGoogleDriveVideoUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'drive.google.com') return false;
    const id = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,200})(?:\/|$)/)?.[1]
      || (['/open', '/uc'].includes(url.pathname) ? url.searchParams.get('id') || '' : '');
    return /^[A-Za-z0-9_-]{10,200}$/.test(id);
  } catch { return false; }
}
function validCloudflareStreamUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'iframe.videodelivery.net') return false;
    const id = url.pathname.split('/').filter(Boolean)[0] || '';
    return /^[a-f0-9]{32}$/i.test(id) && url.pathname === '/' + id;
  } catch { return false; }
}
function validLessonVideoUrl(raw: string) {
  return validYouTubeUrl(raw) || validGoogleDriveVideoUrl(raw) || validCloudflareStreamUrl(raw);
}
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Academy database is not configured. Apply migrations 0024 and 0025.' }, 503);
  const url = new URL(request.url);
  if (url.searchParams.get('myCourses') === '1') {
    const id = await memberId(request, env);
    if (!id) return json({ success: true, authenticated: false, courses: [] });
    const rows = await env.DB.prepare(
      "SELECT course_id, expires_at FROM academy_course_access WHERE member_id = ? AND is_revoked = 0 AND expires_at > CURRENT_TIMESTAMP ORDER BY expires_at DESC"
    ).bind(id).all();
    return json({ success: true, authenticated: true, courses: rows.results || [] });
  }
  const courseId = String(url.searchParams.get('courseId') || '');
  if (!/^[a-z0-9-]{2,50}$/.test(courseId)) return json({ success: false, error: 'Invalid course ID.' }, 400);
  const admin = await isAdmin(request, env);
  const id = await memberId(request, env);
  const access = id ? await env.DB.prepare("SELECT expires_at FROM academy_course_access WHERE member_id = ? AND course_id IN (?, 'all-courses') AND is_revoked = 0 AND expires_at > CURRENT_TIMESTAMP ORDER BY CASE WHEN course_id = ? THEN 0 ELSE 1 END LIMIT 1").bind(id, courseId, courseId).first() : null;
  if (admin) {
    const rows = await env.DB.prepare('SELECT id, course_id, title, description, description_en, youtube_url, thumbnail_url, sort_order, is_published, updated_at FROM academy_course_lessons WHERE course_id = ? ORDER BY sort_order, created_at').bind(courseId).all();
    return json({ success: true, admin: true, hasAccess: Boolean(access), expiresAt: access?.expires_at || null, lessons: rows.results || [] });
  }
  if (!access) { const rows = await env.DB.prepare('SELECT id, title, description, description_en, thumbnail_url, sort_order FROM academy_course_lessons WHERE course_id = ? AND is_published = 1 ORDER BY sort_order, created_at').bind(courseId).all(); return json({ success: true, hasAccess: false, lessons: rows.results || [] }); }
  const rows = await env.DB.prepare('SELECT id, title, description, description_en, youtube_url, thumbnail_url, sort_order FROM academy_course_lessons WHERE course_id = ? AND is_published = 1 ORDER BY sort_order, created_at').bind(courseId).all();
  return json({ success: true, hasAccess: true, expiresAt: access.expires_at, lessons: rows.results || [] });
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'Academy database is not configured. Apply migration 0024.' }, 503);
  const body = await request.json().catch(() => ({})) as { id?: string; courseId?: string; title?: string; youtubeUrl?: string; thumbnailUrl?: string; description?: string; descriptionEn?: string; sortOrder?: number; isPublished?: boolean; action?: string };
  const id = String(body.id || '');
  const courseId = String(body.courseId || '');
  const title = String(body.title || '').trim();
  const youtubeUrl = String(body.youtubeUrl || '').trim();
  const thumbnailUrl = String(body.thumbnailUrl || '').trim();
  const description = String(body.description || '').trim();
  const descriptionEn = String(body.descriptionEn || '').trim();
  if (description.length > 1800 || descriptionEn.length > 1800) return json({ success: false, error: 'Lesson description must be 1800 characters or fewer.' }, 400);
  if (thumbnailUrl) { try { const image = new URL(thumbnailUrl); if (image.protocol !== 'https:' || image.hostname !== 'yhfkcsdtkwxwmrtiktkn.supabase.co' || !image.pathname.startsWith('/storage/v1/object/public/homepage-images/homepage/academy-paid-lesson/')) throw new Error('invalid thumbnail URL'); } catch { return json({ success: false, error: 'Choose a valid Academy thumbnail uploaded to the approved image storage.' }, 400); } }
  if (!/^[A-Za-z0-9_-]{3,80}$/.test(id) || !/^[a-z0-9-]{2,50}$/.test(courseId) || !title || title.length > 180 || !validLessonVideoUrl(youtubeUrl)) {
    return json({ success: false, error: 'Provide a valid lesson ID, course, title and HTTPS YouTube, Google Drive or Cloudflare Stream video URL.' }, 400);
  }
  const sortOrder = Number.isFinite(Number(body.sortOrder)) ? Math.max(0, Math.min(9999, Math.trunc(Number(body.sortOrder)))) : 0;
  const published = body.isPublished ? 1 : 0;
  await env.DB.prepare(
    'INSERT INTO academy_course_lessons (id, course_id, title, description, description_en, youtube_url, thumbnail_url, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET course_id = excluded.course_id, title = excluded.title, description = excluded.description, description_en = excluded.description_en, youtube_url = excluded.youtube_url, thumbnail_url = excluded.thumbnail_url, sort_order = excluded.sort_order, is_published = excluded.is_published, updated_at = CURRENT_TIMESTAMP'
  ).bind(id, courseId, title, description || null, descriptionEn || null, youtubeUrl, thumbnailUrl || null, sortOrder, published).run();
  return json({ success: true, message: published ? 'Paid lesson saved and published.' : 'Paid lesson saved as draft.' });
}
