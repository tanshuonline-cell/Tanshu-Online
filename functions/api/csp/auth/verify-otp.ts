import { CspEnv, customerCookie, hmac, json, normalizeGmail, issueCustomerSession, safeEqual } from '../_auth';

export async function onRequestPost({ request, env }: { request: Request; env: CspEnv }): Promise<Response> {
  const body = await request.json().catch(() => ({})) as { email?: string; otp?: string };
  const email = normalizeGmail(body.email);
  const otp = String(body.otp || '').replace(/\s/g, '');
  if (!email || !/^\d{6}$/.test(otp)) return json({ success: false, error: 'Enter your Gmail address and the 6-digit OTP.' }, 400);
  if (!env.DB || !env.CSP_OTP_SECRET || !env.CSP_SESSION_SECRET) {
    return json({ success: false, code: 'CSP_AUTH_NOT_CONFIGURED', error: 'Customer authentication is not configured yet.' }, 503);
  }

  try {
    const record = await env.DB.prepare(
      "SELECT id, otp_hash, expires_at, attempts FROM csp_email_otps WHERE email = ? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1"
    ).bind(email).first();
    if (!record) return json({ success: false, error: 'No active OTP found. Request a new code.' }, 400);
    if (new Date(record.expires_at).getTime() <= Date.now()) {
      await env.DB.prepare('UPDATE csp_email_otps SET consumed_at = CURRENT_TIMESTAMP WHERE id = ? AND consumed_at IS NULL').bind(record.id).run();
      return json({ success: false, error: 'OTP expired. Request a new code.' }, 400);
    }
    if (Number(record.attempts) >= 5) return json({ success: false, error: 'Too many incorrect attempts. Request a new OTP.' }, 429);

    const suppliedHash = await hmac(email + ':' + otp, env.CSP_OTP_SECRET);
    if (!safeEqual(String(record.otp_hash), suppliedHash)) {
      const attempt = await env.DB.prepare(
        'UPDATE csp_email_otps SET attempts = attempts + 1 WHERE id = ? AND consumed_at IS NULL AND attempts < 5'
      ).bind(record.id).run();
      if (Number(attempt?.meta?.changes || 0) !== 1) {
        return json({ success: false, error: 'This OTP is no longer active. Request a new code.' }, 429);
      }
      return json({ success: false, error: 'Incorrect OTP. Please check the code and try again.' }, 400);
    }

    // Atomically consume the OTP so simultaneous/replayed verification requests cannot
    // both create a valid customer session from the same one-time code.
    const consumed = await env.DB.prepare(
      'UPDATE csp_email_otps SET consumed_at = CURRENT_TIMESTAMP WHERE id = ? AND consumed_at IS NULL AND attempts < 5 AND datetime(expires_at) > CURRENT_TIMESTAMP'
    ).bind(record.id).run();
    if (Number(consumed?.meta?.changes || 0) !== 1) {
      return json({ success: false, error: 'This OTP was already used or has expired. Request a new code.' }, 400);
    }

    const customerId = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO csp_customers (id, email, email_verified_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(email) DO UPDATE SET email_verified_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP"
    ).bind(customerId, email).run();
    const customer = await env.DB.prepare('SELECT id, email, status FROM csp_customers WHERE email = ?').bind(email).first();
    if (!customer || customer.status !== 'active') return json({ success: false, error: 'This customer account is suspended. Please contact support.' }, 403);

    // A successful one-time code proves control of this normalized Gmail address.
    // Create or link one canonical website member without changing CSP subscription/payment rows.
    let member = await env.DB.prepare('SELECT id, status FROM website_members WHERE email = ?').bind(customer.email).first();
    if (!member) {
      const memberId = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO website_members (id, google_sub, email, display_name, status, last_login_at) VALUES (?, ?, ?, ?, 'active', CURRENT_TIMESTAMP)").bind(memberId, 'otp:' + customer.email, customer.email, '').run();
      member = { id: memberId, status: 'active' };
    }
    if (member.status !== 'active') return json({ success: false, error: 'This TANSHU ONLINE member account is suspended. Please contact support.' }, 403);
    await env.DB.prepare('UPDATE csp_customers SET member_id = ? WHERE id = ?').bind(member.id, customer.id).run();
    await env.DB.prepare(`INSERT INTO website_member_categories (member_id, category, first_seen_at, last_seen_at, login_count)
      VALUES (?, 'csp_membership_login', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 1)
      ON CONFLICT(member_id, category) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP, login_count = website_member_categories.login_count + 1`).bind(member.id).run();
    await env.DB.prepare('INSERT INTO website_member_audit (id, member_id, action, category, details_json) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), member.id, 'verified_otp_sign_in', 'csp_membership_login', JSON.stringify({ email: customer.email })).run();

    const token = await issueCustomerSession({ id: customer.id, email: customer.email }, env.CSP_SESSION_SECRET);
    return new Response(JSON.stringify({ success: true, customer: { id: customer.id, email: customer.email }, message: 'Gmail verified successfully.' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Set-Cookie': customerCookie(token) }
    });
  } catch {
    return json({ success: false, error: 'Unable to verify OTP right now.' }, 500);
  }
}
