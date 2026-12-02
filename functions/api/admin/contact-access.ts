interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; GOOGLE_CLIENT_ID?: string; }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
async function hmac(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}
async function isAdmin(request: Request, env: Env): Promise<string | null> {
  if (!env.ADMIN_SECRET_TOKEN) return null;
  const match = (request.headers.get('Cookie') || '').match(/(?:^|;\\s*)tanshu_admin_session=([^;]+)/);
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\\s+/i, '').trim();
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  const parts = token.split('.');
  if (parts.length !== 2 || await hmac(parts[0], env.ADMIN_SECRET_TOKEN) !== parts[1]) return null;
  try { const data = JSON.parse(atob(parts[0])); return data.exp > Date.now() && data.role ? String(data.u || 'admin') : null; } catch { return null; }
}
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const admin = await isAdmin(request, env);
  if (!admin) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'D1 database binding is missing.' }, 503);
  try {
    const settings = await env.DB.prepare("SELECT enabled, channels_json, updated_at FROM contact_access_settings WHERE id = 'global'").first();
    const customers = await env.DB.prepare('SELECT id, email, display_name, avatar_url, status, created_at, last_login_at FROM contact_customers ORDER BY created_at DESC LIMIT 500').all();
    return json({ success: true, googleConfigured: Boolean(env.GOOGLE_CLIENT_ID), settings: { enabled: settings ? Number(settings.enabled) === 1 : true, channels: settings?.channels_json ? JSON.parse(settings.channels_json) : ['whatsapp','email','instagram','facebook'], updatedAt: settings?.updated_at || null }, customers: customers.results || [] });
  } catch { return json({ success: false, error: 'Contact access tables are not installed. Apply migration 0019 to the Preview D1 database.' }, 503); }
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const admin = await isAdmin(request, env);
  if (!admin) return json({ success: false, error: 'Unauthorized admin access.' }, 401);
  if (!env.DB) return json({ success: false, error: 'D1 database binding is missing.' }, 503);
  const body = await request.json().catch(() => ({})) as { action?: string; enabled?: boolean; channels?: string[]; customerId?: string; status?: string };
  try {
    if (body.action === 'settings') {
      const allowed = ['whatsapp','email','instagram','facebook'];
      const channels = Array.from(new Set((Array.isArray(body.channels) ? body.channels : []).filter(v => allowed.includes(v))));
      await env.DB.prepare("INSERT INTO contact_access_settings (id, enabled, channels_json, updated_at) VALUES ('global', ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET enabled = excluded.enabled, channels_json = excluded.channels_json, updated_at = CURRENT_TIMESTAMP").bind(body.enabled ? 1 : 0, JSON.stringify(channels)).run();
      await env.DB.prepare('INSERT INTO contact_access_audit (id, admin_username, action, details_json) VALUES (?, ?, ?, ?)').bind(crypto.randomUUID(), admin, 'update_settings', JSON.stringify({ enabled: Boolean(body.enabled), channels })).run();
      return json({ success: true, message: 'Website contact access settings saved.' });
    }
    if (body.action === 'customer-status' && body.customerId && ['active','suspended'].includes(String(body.status))) {
      const result = await env.DB.prepare('UPDATE contact_customers SET status = ? WHERE id = ?').bind(body.status, body.customerId).run();
      if (Number(result?.meta?.changes || 0) !== 1) return json({ success: false, error: 'Customer record was not found.' }, 404);
      await env.DB.prepare('INSERT INTO contact_access_audit (id, admin_username, action, customer_id, details_json) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), admin, 'customer_status', body.customerId, JSON.stringify({ status: body.status })).run();
      return json({ success: true, message: 'Customer account status updated.' });
    }
    return json({ success: false, error: 'Unsupported contact access action.' }, 400);
  } catch { return json({ success: false, error: 'Unable to save contact access settings. Confirm migration 0019 is applied.' }, 503); }
}
