interface Env { DB?: any; GOOGLE_CLIENT_ID?: string; CONTACT_SESSION_SECRET?: string; CSP_SESSION_SECRET?: string; }
const json = (data: unknown, status = 200, headers: Record<string,string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}
function sessionSecret(env: Env): string { return env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || ''; }
function cookie(token: string): string {
  return 'tanshu_contact_session=' + encodeURIComponent(token) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000';
}
async function readSession(request: Request, secret: string): Promise<{ id: string; email: string } | null> {
  const match = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  if (!match) return null;
  try {
    const token = decodeURIComponent(match[1]);
    const parts = token.split('.');
    if (parts.length !== 2 || await hmac(parts[0], secret) !== parts[1]) return null;
    const payload = JSON.parse(atob(parts[0]));
    if (!payload.sub || !payload.email || !payload.exp || payload.exp < Date.now()) return null;
    return { id: String(payload.sub), email: String(payload.email) };
  } catch { return null; }
}
async function getSettings(db: any) {
  const row = await db.prepare("SELECT enabled, channels_json FROM contact_access_settings WHERE id = 'global'").first();
  let channels = ['whatsapp','email','instagram','facebook'];
  try { if (row?.channels_json) channels = JSON.parse(row.channels_json); } catch {}
  return { enabled: row ? Number(row.enabled) === 1 : true, channels: channels.filter((v: string) => ['whatsapp','email','instagram','facebook'].includes(v)) };
}
export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB || !env.GOOGLE_CLIENT_ID || !sessionSecret(env)) return json({ success: false, error: 'Google customer sign-in is not configured on this deployment yet.' }, 503);
  const body = await request.json().catch(() => ({})) as { credential?: string };
  const credential = String(body.credential || '');
  if (!credential || credential.length > 10000) return json({ success: false, error: 'Google sign-in credential is missing or invalid.' }, 400);
  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
    if (!tokenResponse.ok) return json({ success: false, error: 'Google could not verify this sign-in. Please try again.' }, 401);
    const claims = await tokenResponse.json() as Record<string, any>;
    const issuer = String(claims.iss || '');
    const expiry = Number(claims.exp || 0) * 1000;
    const email = String(claims.email || '').trim().toLowerCase();
    if (!['accounts.google.com','https://accounts.google.com'].includes(issuer) ||
        claims.aud !== env.GOOGLE_CLIENT_ID || expiry <= Date.now() ||
        !(claims.email_verified === true || claims.email_verified === 'true') ||
        !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@gmail\.com$/.test(email)) {
      return json({ success: false, error: 'Please choose a verified Gmail account to continue.' }, 403);
    }
    const settings = await getSettings(env.DB);
    if (!settings.enabled) return json({ success: false, error: 'Customer contact sign-in is temporarily disabled by the administrator.' }, 403);
    const googleSub = String(claims.sub || '');
    if (!googleSub) return json({ success: false, error: 'Google account identity is missing.' }, 401);
    const categoryInput = String((body as any).category || 'contact').toLowerCase();
    const allowedCategories = ['contact','contact_whatsapp','contact_email','contact_instagram','contact_facebook','video_learning_center','learn_and_earn_academy','website_services'];
    const category = allowedCategories.includes(categoryInput) ? categoryInput : 'contact';
    const displayName = String(claims.name || '').slice(0,160);
    const avatarUrl = String(claims.picture || '').slice(0,1000);

    const existingContact = await env.DB.prepare('SELECT id, status FROM contact_customers WHERE google_sub = ? OR email = ?').bind(googleSub, email).first();
    if (existingContact?.status === 'suspended') return json({ success: false, error: 'This customer account is suspended. Please contact the website administrator.' }, 403);
    let member = await env.DB.prepare('SELECT id, status FROM website_members WHERE google_sub = ?').bind(googleSub).first();
    if (!member) {
      const emailOwner = await env.DB.prepare('SELECT id, google_sub, status FROM website_members WHERE email = ?').bind(email).first();
      if (emailOwner && String(emailOwner.google_sub || '') === 'otp:' + email) {
        await env.DB.prepare('UPDATE website_members SET google_sub = ?, display_name = ?, avatar_url = ?, last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(googleSub, displayName, avatarUrl, emailOwner.id).run();
        member = emailOwner;
      } else if (emailOwner && emailOwner.google_sub !== googleSub) {
        return json({ success: false, error: 'This Gmail is already linked to a different Google identity. Please contact support.' }, 409);
      } else {
        const memberId = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO website_members (id, google_sub, email, display_name, avatar_url, status, last_login_at) VALUES (?, ?, ?, ?, ?, 'active', CURRENT_TIMESTAMP)").bind(memberId, googleSub, email, displayName, avatarUrl).run();
        member = { id: memberId, status: 'active' };
      }
    }
    await env.DB.prepare('UPDATE website_members SET email = ?, display_name = ?, avatar_url = ?, last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(email, displayName, avatarUrl, member.id).run();
    if (member.status !== 'active') return json({ success: false, error: 'This TANSHU ONLINE member account is suspended. Please contact the website administrator.' }, 403);

    let customer = existingContact;
    const customerId = customer?.id || crypto.randomUUID();
    if (customer?.id) {
      await env.DB.prepare('UPDATE contact_customers SET google_sub = ?, email = ?, display_name = ?, avatar_url = ?, member_id = ?, last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(googleSub, email, displayName, avatarUrl, member.id, customerId).run();
    } else {
      await env.DB.prepare("INSERT INTO contact_customers (id, google_sub, email, display_name, avatar_url, status, member_id, last_login_at) VALUES (?, ?, ?, ?, ?, 'active', ?, CURRENT_TIMESTAMP)").bind(customerId, googleSub, email, displayName, avatarUrl, member.id).run();
    }
    customer = await env.DB.prepare('SELECT id, status FROM contact_customers WHERE id = ?').bind(customerId).first();
    if (!customer || customer.status !== 'active') return json({ success: false, error: 'Customer record could not be activated.' }, 403);

    await env.DB.prepare('UPDATE csp_customers SET member_id = ? WHERE email = ?').bind(member.id, email).run();
    await env.DB.prepare(`INSERT INTO website_member_categories (member_id, category, first_seen_at, last_seen_at, login_count)
      VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
      ON CONFLICT(member_id, category) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP, login_count = website_member_categories.login_count + 1`).bind(member.id, category).run();
    await env.DB.prepare('INSERT INTO website_member_audit (id, member_id, action, category, details_json) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), member.id, 'sign_in', category, JSON.stringify({ channel: category })).run();

    const payload = btoa(JSON.stringify({ sub: customer.id, memberId: member.id, googleSub, email, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 }));
    const token = payload + '.' + await hmac(payload, sessionSecret(env));
    return json({ success: true, customer: { email }, message: 'Free customer sign-in successful.' }, 200, { 'Set-Cookie': cookie(token) });
  } catch {
    return json({ success: false, error: 'Unable to complete Google sign-in right now. Please try again.' }, 503);
  }
}
