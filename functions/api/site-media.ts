interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }
async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env): Promise<boolean> {
  const secret = env.ADMIN_SECRET_TOKEN;
  if (!secret || secret.includes('YOUR_')) return false;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig || await hmac(payload, secret) !== sig) return false;
    const data = JSON.parse(atob(payload));
    return Boolean(data.exp) && data.exp > Date.now() && data.role === 'superadmin';
  } catch { return false; }
}
async function isValidPreviewToken(token: string, env: Env): Promise<boolean> {
  const secret = env.ADMIN_SECRET_TOKEN;
  if (!secret || !token) return false;
  const [rawExpiry, suppliedSignature] = token.split('.');
  const expiry = Number(rawExpiry);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now() || expiry > Date.now() + 15 * 60 * 1000 || !suppliedSignature) return false;
  try { return await hmac('media-preview:' + rawExpiry, secret) === suppliedSignature; }
  catch { return false; }
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Media database is not configured. Apply migration 0016.' }, 503);
  try {
    const admin = await isAdmin(request, env);
    const requestUrl = new URL(request.url);
    const previewRequested = requestUrl.searchParams.get('preview') === '1';
    const previewToken = requestUrl.searchParams.get('previewToken') || '';
    const previewTokenValid = await isValidPreviewToken(previewToken, env);
    const previewMode = previewRequested && (admin || previewTokenValid);
    const { results } = await env.DB.prepare('SELECT asset_key, draft_json, published_json, updated_at, published_at FROM site_media_assets').all();
    const assets: Record<string, unknown> = {};
    const publicSafeMedia = (assetKey: string, raw: string) => {
      const value = JSON.parse(raw) as Record<string, unknown>;
      // Document-by-document guidance is now served only by the paid, protected API.
      // Never expose any legacy/draft documentTopics payload through public or preview media JSON.
      if (!admin && assetKey === 'vlc.document-library') delete value.documentTopics;
      return value;
    };
    for (const row of results || []) {
      if (previewMode) assets[row.asset_key] = publicSafeMedia(row.asset_key, row.draft_json);
      else if (admin) assets[row.asset_key] = { draft: JSON.parse(row.draft_json), published: row.published_json ? JSON.parse(row.published_json) : null, updatedAt: row.updated_at, publishedAt: row.published_at };
      else if (row.published_json) assets[row.asset_key] = publicSafeMedia(row.asset_key, row.published_json);
    }
    return json({ success: true, assets, previewMode });
  } catch { return json({ success: false, error: 'Could not load media settings.' }, 500); }
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'Media database is not configured. Apply migration 0016.' }, 503);
  const body = await request.json().catch(() => ({})) as { key?: string; value?: unknown; action?: string };
  if (body.action === 'preview-token') {
    const expires = String(Date.now() + 10 * 60 * 1000);
    return json({ success: true, previewToken: expires + '.' + await hmac('media-preview:' + expires, env.ADMIN_SECRET_TOKEN!) });
  }
  if (!body.key || !/^[a-z0-9][a-z0-9._:-]{1,180}$/i.test(body.key) || !body.value || typeof body.value !== 'object' || !['draft','publish'].includes(String(body.action))) return json({ success: false, error: 'Invalid media update.' }, 400);
  const serialized = JSON.stringify(body.value);
  if (serialized.length > 12000) return json({ success: false, error: 'Media metadata is too large.' }, 413);
  try {
    await env.DB.prepare(`INSERT INTO site_media_assets (asset_key, draft_json, published_json, updated_at, published_at)
      VALUES (?, ?, CASE WHEN ? = 'publish' THEN ? ELSE NULL END, CURRENT_TIMESTAMP, CASE WHEN ? = 'publish' THEN CURRENT_TIMESTAMP ELSE NULL END)
      ON CONFLICT(asset_key) DO UPDATE SET draft_json = excluded.draft_json,
      published_json = CASE WHEN ? = 'publish' THEN excluded.published_json ELSE site_media_assets.published_json END,
      updated_at = CURRENT_TIMESTAMP,
      published_at = CASE WHEN ? = 'publish' THEN CURRENT_TIMESTAMP ELSE site_media_assets.published_at END`)
      .bind(body.key, serialized, body.action, serialized, body.action, body.action, body.action).run();
    return json({ success: true, action: body.action, message: body.action === 'publish' ? 'Media changes published.' : 'Media draft saved.' });
  } catch { return json({ success: false, error: 'Could not save media settings. Apply migration 0016.' }, 503); }
}
