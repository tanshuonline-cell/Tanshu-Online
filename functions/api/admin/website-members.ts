interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
async function hmac(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env): Promise<boolean> {
  if (!env.ADMIN_SECRET_TOKEN) return false;
  const match = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  const parts = token.split('.');
  if (parts.length !== 2 || await hmac(parts[0], env.ADMIN_SECRET_TOKEN) !== parts[1]) return false;
  try { const data = JSON.parse(atob(parts[0])); return data.exp > Date.now() && Boolean(data.role); } catch { return false; }
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'D1 database binding is missing.' }, 503);
  const body = await request.json().catch(() => ({})) as { memberId?: string; status?: string };
  if (!body.memberId || !['active','suspended'].includes(String(body.status))) return json({ success: false, error: 'A valid member and status are required.' }, 400);
  try {
    const result = await env.DB.prepare('UPDATE website_members SET status = ? WHERE id = ?').bind(body.status, body.memberId).run();
    if (Number(result?.meta?.changes || 0) !== 1) return json({ success: false, error: 'Member record was not found.' }, 404);
    await env.DB.prepare('UPDATE contact_customers SET status = ? WHERE member_id = ?').bind(body.status, body.memberId).run();
    await env.DB.prepare('INSERT INTO website_member_audit (id, member_id, action, details_json) VALUES (?, ?, ?, ?)').bind(crypto.randomUUID(), body.memberId, 'admin_status_change', JSON.stringify({ status: body.status })).run();
    return json({ success: true, message: 'Website member status updated.' });
  } catch { return json({ success: false, error: 'Unable to update member status.' }, 503); }
}

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'D1 database binding is missing.' }, 503);
  try {
    const total = await env.DB.prepare("SELECT COUNT(*) AS total FROM website_members").first();
    const active = await env.DB.prepare("SELECT COUNT(*) AS total FROM website_members WHERE status = 'active'").first();
    const today = await env.DB.prepare("SELECT COUNT(*) AS total FROM website_members WHERE date(created_at) = date('now')").first();
    const categories = await env.DB.prepare("SELECT category, COUNT(DISTINCT member_id) AS members FROM website_member_categories GROUP BY category ORDER BY members DESC, category ASC").all();
    const members = await env.DB.prepare(`SELECT m.id, m.email, m.display_name, m.status, m.created_at, m.last_login_at,
      GROUP_CONCAT(c.category, ', ') AS categories
      FROM website_members m LEFT JOIN website_member_categories c ON c.member_id = m.id
      GROUP BY m.id ORDER BY m.created_at DESC LIMIT 500`).all();
    return json({ success: true, totals: { all: Number(total?.total || 0), active: Number(active?.total || 0), today: Number(today?.total || 0) }, categories: categories.results || [], members: members.results || [] });
  } catch {
    return json({ success: false, error: 'Unified member tables are not installed. Apply migration 0020 to the Preview D1 database.' }, 503);
  }
}
