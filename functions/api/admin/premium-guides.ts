import { safeEqual } from '../csp/_auth';
// Cloudflare Pages Function: /api/admin/premium-guides
// Admin-only CRUD for the isolated Premium Guides tables.
interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store, private' };
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

async function sign(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env): Promise<boolean> {
  const secret = String(env.ADMIN_SECRET_TOKEN || '');
  if (!secret || secret.includes('YOUR_')) return false;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  const token = match?.[1];
  if (!token) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra || !safeEqual(await sign(payload, secret), signature)) return false;
  try { const data = JSON.parse(atob(payload)); return data.role === 'superadmin' && data.exp > Date.now(); } catch { return false; }
}
function validHttpsUrl(value: unknown): string | null {
  if (value == null || value === '') return null;
  try { const url = new URL(String(value).trim()); return url.protocol === 'https:' ? url.toString() : null; } catch { return null; }
}
function toBool(value: unknown): number { return value === true || value === 1 ? 1 : 0; }

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return reply({ success: false, error: 'Admin authentication required.' }, 401);
  if (!env.DB) return reply({ success: false, error: 'Premium Guides D1 binding DB is unavailable.' }, 503);
  try {
    const { results } = await env.DB.prepare('SELECT * FROM premium_guides ORDER BY updated_at DESC').all();
    const guides = await Promise.all((results || []).map(async (row: any) => {
      const lessonRows = await env.DB.prepare('SELECT id, lesson_number, title, description, source_type, source_url, thumbnail_url, is_published FROM premium_guide_video_lessons WHERE guide_id=? ORDER BY lesson_number ASC').bind(row.id).all();
      const savedLessons = (lessonRows.results || []).map((lesson: any) => ({ ...lesson, is_published: Boolean(lesson.is_published) }));
      const video_lessons = savedLessons.length ? savedLessons : (row.video_source_url ? [{
        id: 'legacy-' + row.id, lesson_number: 1, title: row.video_title || 'Lesson 1',
        description: row.video_description || '', source_type: row.video_source_type || 'google-drive',
        source_url: row.video_source_url, thumbnail_url: row.video_thumbnail_url || '', is_published: true
      }] : []);
      return { ...row,
        is_published: Boolean(row.is_published), homepage_featured: Boolean(row.homepage_featured),
        blog_enabled: Boolean(row.blog_enabled), audio_enabled: Boolean(row.audio_enabled), video_enabled: Boolean(row.video_enabled),
        blog_content: (() => { try { return JSON.parse(row.blog_content_json || '{}'); } catch { return {}; } })(),
        blog_price: Number(row.blog_price_paise || 0) / 100, video_price: Number(row.video_price_paise || 0) / 100,
        video_lessons
      };
    }));
    return reply({ success: true, guides });
  } catch (error) { return reply({ success: false, error: error instanceof Error ? error.message : 'Unable to load guides.' }, 500); }
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return reply({ success: false, error: 'Admin authentication required.' }, 401);
  if (!env.DB) return reply({ success: false, error: 'Preview D1 binding DB is unavailable.' }, 503);
  // Same-origin only: the admin cookie is SameSite=Strict and must never be opened to the public guide origin.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply({ success: false, error: 'Cross-origin admin request rejected.' }, 403);
  try {
    const body = await request.json() as any;
    const id = String(body.id || crypto.randomUUID()).trim();
    const title = String(body.title || '').trim();
    const slug = String(body.slug || '').trim().toLowerCase();
    if (!title || title.length > 180) return reply({ success: false, error: 'Guide title is required (maximum 180 characters).' }, 400);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return reply({ success: false, error: 'Use a valid URL slug with lowercase letters, numbers and hyphens.' }, 400);
    const blogContent = body.blog_content ?? {};
    let blogJson: string;
    try { blogJson = JSON.stringify(blogContent); if (blogJson.length > 500000) throw new Error(); } catch { return reply({ success: false, error: 'Blog content must be valid JSON and under 500 KB.' }, 400); }
    const blogMode = body.blog_access_mode === 'paid' ? 'paid' : 'free';
    const videoMode = body.video_access_mode === 'free' ? 'free' : 'paid';
    const blogPrice = Math.round(Number(body.blog_price || 0) * 100);
    const videoPrice = Math.round(Number(body.video_price || 0) * 100);
    if (!Number.isSafeInteger(blogPrice) || blogPrice < 0 || (blogMode === 'paid' && blogPrice < 100)) return reply({ success: false, error: 'Paid blog price must be at least ₹1.' }, 400);
    if (!Number.isSafeInteger(videoPrice) || videoPrice < 0 || (videoMode === 'paid' && body.video_enabled && videoPrice < 100)) return reply({ success: false, error: 'Paid video price must be at least ₹1.' }, 400);
    const videoSource = ['google-drive','youtube-unlisted','youtube-public','cloudflare-stream'].includes(body.video_source_type) ? body.video_source_type : null;
    const audioSource = ['google-drive','youtube','external'].includes(body.audio_source_type) ? body.audio_source_type : null;
    const videoUrl = body.video_source_url ? validHttpsUrl(body.video_source_url) : null;
    const audioUrl = body.audio_source_url ? validHttpsUrl(body.audio_source_url) : null;
    const thumb = body.video_thumbnail_url ? validHttpsUrl(body.video_thumbnail_url) : null;
    const rawLessons = Array.isArray(body.video_lessons) ? body.video_lessons : (body.video_source_url ? [{
      lesson_number: 1, title: body.video_title || 'Lesson 1', description: body.video_description || '',
      source_type: body.video_source_type, source_url: body.video_source_url, thumbnail_url: body.video_thumbnail_url, is_published: true
    }] : []);
    if (rawLessons.length > 100) return reply({ success: false, error: 'A course can contain at most 100 lessons.' }, 400);
    const lessons = rawLessons.map((lesson: any, index: number) => ({
      id: String(lesson.id || crypto.randomUUID()),
      lesson_number: index + 1,
      title: String(lesson.title || '').trim().slice(0, 180),
      description: String(lesson.description || '').trim().slice(0, 2000),
      source_type: ['google-drive','youtube-unlisted','youtube-public','cloudflare-stream'].includes(lesson.source_type) ? lesson.source_type : null,
      source_url: validHttpsUrl(lesson.source_url),
      thumbnail_url: lesson.thumbnail_url ? validHttpsUrl(lesson.thumbnail_url) : null,
      is_published: lesson.is_published === false ? 0 : 1
    }));
    if (lessons.some((lesson: any) => !lesson.title || !lesson.source_type || !lesson.source_url || (lesson.thumbnail_url === null && rawLessons[lessons.indexOf(lesson)]?.thumbnail_url))) {
      return reply({ success: false, error: 'हर प्रकाशित lesson के लिए title, supported source और valid HTTPS video URL जरूरी है।' }, 400);
    }
    if (body.video_source_url && !videoUrl) return reply({ success: false, error: 'Video source must be a valid HTTPS URL.' }, 400);
    if (body.audio_source_url && !audioUrl) return reply({ success: false, error: 'Audio source must be a valid HTTPS URL.' }, 400);
    if (body.video_thumbnail_url && !thumb) return reply({ success: false, error: 'Thumbnail must be a valid HTTPS URL.' }, 400);
    if (toBool(body.is_published) && body.video_enabled && (!videoSource || !videoUrl)) return reply({ success: false, error: 'Publish करने से पहले enabled video के लिए supported source और HTTPS URL जरूरी है।' }, 400);
    if (toBool(body.is_published) && body.audio_enabled && (!audioSource || !audioUrl)) return reply({ success: false, error: 'Publish करने से पहले enabled audio के लिए supported source और HTTPS URL जरूरी है।' }, 400);
    await env.DB.prepare(`INSERT INTO premium_guides (
      id, slug, title, description, is_published, homepage_featured,
      blog_enabled, blog_access_mode, blog_price_paise, blog_content_json,
      audio_enabled, audio_source_type, audio_source_url,
      video_enabled, video_access_mode, video_price_paise, video_title, video_description,
      video_source_type, video_source_url, video_thumbnail_url, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, description=excluded.description,
      is_published=excluded.is_published, homepage_featured=excluded.homepage_featured,
      blog_enabled=excluded.blog_enabled, blog_access_mode=excluded.blog_access_mode,
      blog_price_paise=excluded.blog_price_paise, blog_content_json=excluded.blog_content_json,
      audio_enabled=excluded.audio_enabled, audio_source_type=excluded.audio_source_type, audio_source_url=excluded.audio_source_url,
      video_enabled=excluded.video_enabled, video_access_mode=excluded.video_access_mode, video_price_paise=excluded.video_price_paise,
      video_title=excluded.video_title, video_description=excluded.video_description,
      video_source_type=excluded.video_source_type, video_source_url=excluded.video_source_url,
      video_thumbnail_url=excluded.video_thumbnail_url, updated_at=CURRENT_TIMESTAMP`)
      .bind(id, slug, title, String(body.description || '').slice(0, 2000), toBool(body.is_published), toBool(body.homepage_featured),
        toBool(body.blog_enabled), blogMode, blogPrice, blogJson,
        toBool(body.audio_enabled), audioSource, audioUrl,
        toBool(body.video_enabled), videoMode, videoPrice, String(body.video_title || '').slice(0, 180),
        String(body.video_description || '').slice(0, 2000), videoSource, videoUrl, thumb);
    const guideSave = env.DB.prepare(`INSERT INTO premium_guides (
      id, slug, title, description, is_published, homepage_featured,
      blog_enabled, blog_access_mode, blog_price_paise, blog_content_json,
      audio_enabled, audio_source_type, audio_source_url,
      video_enabled, video_access_mode, video_price_paise, video_title, video_description,
      video_source_type, video_source_url, video_thumbnail_url, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, description=excluded.description,
      is_published=excluded.is_published, homepage_featured=excluded.homepage_featured,
      blog_enabled=excluded.blog_enabled, blog_access_mode=excluded.blog_access_mode,
      blog_price_paise=excluded.blog_price_paise, blog_content_json=excluded.blog_content_json,
      audio_enabled=excluded.audio_enabled, audio_source_type=excluded.audio_source_type, audio_source_url=excluded.audio_source_url,
      video_enabled=excluded.video_enabled, video_access_mode=excluded.video_access_mode, video_price_paise=excluded.video_price_paise,
      video_title=excluded.video_title, video_description=excluded.video_description,
      video_source_type=excluded.video_source_type, video_source_url=excluded.video_source_url,
      video_thumbnail_url=excluded.video_thumbnail_url, updated_at=CURRENT_TIMESTAMP`).bind(id, slug, title, String(body.description || '').slice(0, 2000), toBool(body.is_published), toBool(body.homepage_featured),
        toBool(body.blog_enabled), blogMode, blogPrice, blogJson,
        toBool(body.audio_enabled), audioSource, audioUrl,
        toBool(body.video_enabled), videoMode, videoPrice, String(body.video_title || '').slice(0, 180),
        String(body.video_description || '').slice(0, 2000), videoSource, videoUrl, thumb);
    const lessonStatements = lessons.map((lesson: any) => env.DB.prepare(`INSERT INTO premium_guide_video_lessons
      (id, guide_id, lesson_number, title, description, source_type, source_url, thumbnail_url, is_published, updated_at)
      VALUES(?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)`).bind(lesson.id, id, lesson.lesson_number, lesson.title, lesson.description,
      lesson.source_type, lesson.source_url, lesson.thumbnail_url, lesson.is_published));
    await env.DB.batch([guideSave, env.DB.prepare('DELETE FROM premium_guide_video_lessons WHERE guide_id=?').bind(id), ...lessonStatements]);
    return reply({ success: true, id, message: 'Premium Guide and course lessons saved.' });
  } catch (error) { return reply({ success: false, error: error instanceof Error ? error.message : 'Unable to save guide.' }, 500); }
}

export async function onRequestOptions(): Promise<Response> { return new Response(null, { status: 204, headers }); }
