interface Env {
  DB?: any;
  ADMIN_SECRET_TOKEN?: string;
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

async function signature(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function isAdmin(request: Request, secret?: string): Promise<boolean> {
  if (!secret) return false;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  if (!match) return false;
  try {
    const token = decodeURIComponent(match[1]);
    const [payload, supplied] = token.split('.');
    if (!payload || !supplied) return false;
    const expected = await signature(payload, secret);
    if (expected.length !== supplied.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
    if (diff !== 0) return false;
    const data = JSON.parse(atob(payload));
    return Boolean(data.exp && data.exp > Date.now() && data.role === 'superadmin');
  } catch {
    return false;
  }
}

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, total: 0, users: [], error: 'Activity storage is not configured.' }, 503);
  try {
    await env.DB.prepare("DELETE FROM site_live_activity WHERE last_seen_at < datetime('now', '-5 minutes')").run();
    const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM site_live_activity').first();
    const admin = await isAdmin(request, env.ADMIN_SECRET_TOKEN);
    if (!admin) return json({ success: true, total: Number(count?.total || 0), users: [] });
    const rows = await env.DB.prepare(
      "SELECT display_name, tool_label, page_path, last_seen_at FROM site_live_activity ORDER BY last_seen_at DESC LIMIT 100"
    ).all();
    return json({ success: true, total: Number(count?.total || 0), users: rows.results || [], admin: true });
  } catch {
    return json({ success: false, total: 0, users: [], error: 'Live activity is not ready. Apply migration 0017 first.' }, 503);
  }
}
