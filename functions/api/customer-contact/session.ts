import { readCustomerSession } from '../csp/_auth';
interface Env { DB?: any; CONTACT_SESSION_SECRET?: string; CSP_SESSION_SECRET?: string; }
const json = (data: unknown, status = 200, headers: Record<string,string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}
export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, authenticated: false, enabled: true, channels: ['whatsapp','email','instagram','facebook'] }, 503);
  try {
    const settings = await env.DB.prepare("SELECT enabled, channels_json FROM contact_access_settings WHERE id = 'global'").first();
    let channels = ['whatsapp','email','instagram','facebook'];
    try { if (settings?.channels_json) channels = JSON.parse(settings.channels_json); } catch {}
    const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
    const match = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
    if (!secret || !match) {
      const cspSession = env.CSP_SESSION_SECRET ? await readCustomerSession(request, env.CSP_SESSION_SECRET) : null;
      if (cspSession) {
        const cspCustomer = await env.DB.prepare('SELECT id, email, status, member_id FROM csp_customers WHERE id = ? AND email = ?').bind(cspSession.id, cspSession.email).first();
        if (cspCustomer?.status === 'active' && cspCustomer.member_id) {
          const cspMember = await env.DB.prepare('SELECT id, email, status FROM website_members WHERE id = ?').bind(cspCustomer.member_id).first();
          if (cspMember?.status === 'active') {
            const requestedCategory = new URL(request.url).searchParams.get('category') || '';
            const allowedCategories = ['contact_whatsapp','contact_email','contact_instagram','contact_facebook','video_learning_center','learn_and_earn_academy','website_services'];
            if (allowedCategories.includes(requestedCategory)) {
              await env.DB.prepare(`INSERT INTO website_member_categories (member_id, category, first_seen_at, last_seen_at, login_count)
                VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
                ON CONFLICT(member_id, category) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP, login_count = website_member_categories.login_count + 1`).bind(cspMember.id, requestedCategory).run();
            }
            const cspCategories = await env.DB.prepare('SELECT category FROM website_member_categories WHERE member_id = ? ORDER BY last_seen_at DESC').bind(cspMember.id).all();
            return json({ success: true, authenticated: true, customer: { email: cspCustomer.email }, member: { id: cspMember.id, email: cspMember.email, categories: (cspCategories.results || []).map((row: any) => row.category) }, enabled: settings ? Number(settings.enabled) === 1 : true, channels });
          }
        }
      }
      return json({ success: true, authenticated: false, enabled: settings ? Number(settings.enabled) === 1 : true, channels });
    }
    const token = decodeURIComponent(match[1]);
    const parts = token.split('.');
    if (parts.length !== 2 || await hmac(parts[0], secret) !== parts[1]) return json({ success: true, authenticated: false, enabled: true, channels });
    const payload = JSON.parse(atob(parts[0]));
    if (!payload.sub || !payload.email || payload.exp < Date.now()) return json({ success: true, authenticated: false, enabled: true, channels });
    const customer = await env.DB.prepare('SELECT id, email, status, member_id FROM contact_customers WHERE id = ?').bind(payload.sub).first();
    if (!customer || customer.status !== 'active' || !payload.memberId) return json({ success: true, authenticated: false, enabled: settings ? Number(settings.enabled) === 1 : true, channels });
    const member = await env.DB.prepare('SELECT id, email, status FROM website_members WHERE id = ?').bind(payload.memberId).first();
    if (!member || member.status !== 'active' || customer.member_id !== member.id) return json({ success: true, authenticated: false, enabled: settings ? Number(settings.enabled) === 1 : true, channels });
    const requestedCategory = new URL(request.url).searchParams.get('category') || '';
    const allowedCategories = ['contact_whatsapp','contact_email','contact_instagram','contact_facebook','video_learning_center','learn_and_earn_academy','website_services'];
    if (allowedCategories.includes(requestedCategory)) {
      await env.DB.prepare(`INSERT INTO website_member_categories (member_id, category, first_seen_at, last_seen_at, login_count)
        VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
        ON CONFLICT(member_id, category) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP, login_count = website_member_categories.login_count + 1`).bind(member.id, requestedCategory).run();
      await env.DB.prepare('INSERT INTO website_member_audit (id, member_id, action, category, details_json) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), member.id, 'service_visit', requestedCategory, '{}').run();
    }
    const categories = await env.DB.prepare('SELECT category FROM website_member_categories WHERE member_id = ? ORDER BY last_seen_at DESC').bind(member.id).all();
    return json({ success: true, authenticated: true, customer: { email: customer.email }, member: { id: member.id, email: member.email, categories: (categories.results || []).map((row: any) => row.category) }, enabled: settings ? Number(settings.enabled) === 1 : true, channels });
  } catch { return json({ success: false, authenticated: false, enabled: true, channels: ['whatsapp','email','instagram','facebook'] }, 503); }
}
export async function onRequestPost(): Promise<Response> {
  return json({ success: true }, 200, { 'Set-Cookie': 'tanshu_contact_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
}
