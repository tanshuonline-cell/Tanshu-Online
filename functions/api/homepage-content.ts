interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }
async function signature(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env): Promise<boolean> {
  const secret = env.ADMIN_SECRET_TOKEN;
  if (!secret || secret.includes('YOUR_')) return false;
  try {
    const cookie = request.headers.get('Cookie') || '';
    const match = cookie.match(/(?:^|;\\s*)tanshu_admin_session=([^;]+)/);
    const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\\s+/i, '').trim();
    const token = bearer || (match ? decodeURIComponent(match[1]) : '');
    if (!token || token.length > 4096) return false;
    const [payload, supplied] = token.split('.');
    if (!payload || !supplied) return false;
    const expected = await signature(payload, secret);
    if (expected.length !== supplied.length) return false;
    let difference = 0;
    for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
    if (difference !== 0) return false;
    const data = JSON.parse(atob(payload));
    return data.role === 'superadmin' && Number.isFinite(data.exp) && data.exp > Date.now();
  } catch { return false; }
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const defaults = { heroTitle: 'Your Digital World, All in One Place.', heroSubtitle: 'Discover smart digital tools, useful public services, and clear citizen guides—all in one simple workspace.', heroImage: 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg', profilePhoto: '/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', logoText: 'TANSHU ONLINE', sections: [] as Array<{ id: string; title: string; body: string; image?: string }> };
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Homepage content database is not configured.' }, 503);
  try {
    const row = await env.DB.prepare('SELECT draft_json, published_json, updated_at, published_at FROM homepage_content WHERE id = 1').first();
    const admin = await isAdmin(request, env);
    const content = row ? JSON.parse(row.published_json) : defaults;
    return json({ success: true, content, ...(admin ? { draft: row ? JSON.parse(row.draft_json) : defaults, updatedAt: row?.updated_at || null, publishedAt: row?.published_at || null } : {}) });
  } catch { return json({ success: false, error: 'Homepage content is unavailable. Apply migration 0015 first.' }, 503); }
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'Homepage content database is not configured.' }, 503);
  const body = await request.json().catch(() => ({})) as { content?: Record<string, unknown>; action?: string };
  if (!body.content || !['draft', 'publish'].includes(String(body.action))) return json({ success: false, error: 'Invalid homepage content or action.' }, 400);
  const content: Record<string, any> = { ...defaults, ...body.content };
  for (const key of ['heroTitle', 'heroSubtitle', 'heroImage', 'profilePhoto', 'logoText']) if (typeof content[key] !== 'string' || (content[key] as string).length > 5000) return json({ success: false, error: 'Invalid homepage field: ' + key }, 400);
  if (!Array.isArray(content.sections) || content.sections.length > 30 || content.sections.some((section: any) => !section || typeof section.id !== 'string' || typeof section.title !== 'string' || typeof section.body !== 'string' || (section.image !== undefined && (typeof section.image !== 'string' || section.image.length > 700000)) || section.id.length > 100 || section.title.length > 300 || section.body.length > 5000)) return json({ success: false, error: 'Invalid homepage sections.' }, 400);
  const serialized = JSON.stringify(content);
  try {
    await env.DB.prepare(`INSERT INTO homepage_content (id, draft_json, published_json, updated_at, published_at)
      VALUES (1, ?, ?, CURRENT_TIMESTAMP, CASE WHEN ? = 'publish' THEN CURRENT_TIMESTAMP ELSE NULL END)
      ON CONFLICT(id) DO UPDATE SET draft_json = excluded.draft_json,
      published_json = CASE WHEN ? = 'publish' THEN excluded.published_json ELSE homepage_content.published_json END,
      updated_at = CURRENT_TIMESTAMP,
      published_at = CASE WHEN ? = 'publish' THEN CURRENT_TIMESTAMP ELSE homepage_content.published_at END`)
      .bind(serialized, body.action === 'publish' ? serialized : JSON.stringify(defaults), body.action, body.action, body.action).run();
    return json({ success: true, action: body.action, message: body.action === 'publish' ? 'Homepage published.' : 'Preview draft saved.' });
  } catch { return json({ success: false, error: 'Could not save homepage content. Check migration 0015.' }, 503); }
}
