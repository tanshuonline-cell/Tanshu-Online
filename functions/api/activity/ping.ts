import { readCustomerSession } from '../csp/_auth';

interface Env {
  DB?: any;
  CONTACT_SESSION_SECRET?: string;
  CSP_SESSION_SECRET?: string;
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

async function hashVisitorId(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function hmac(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function getVerifiedMemberName(request: Request, env: Env): Promise<string> {
  const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
  const cookieHeader = request.headers.get('Cookie') || '';
  const contactCookie = cookieHeader.match(/(?:^|;\\s*)tanshu_contact_session=([^;]+)/);
  if (secret && contactCookie) {
    try {
      const token = decodeURIComponent(contactCookie[1]);
      const [encodedPayload, suppliedSignature] = token.split('.');
      if (encodedPayload && suppliedSignature && await hmac(encodedPayload, secret) === suppliedSignature) {
        const payload = JSON.parse(atob(encodedPayload));
        if (payload.sub && payload.memberId && payload.exp > Date.now()) {
          const customer = await env.DB.prepare(
            'SELECT status, member_id FROM contact_customers WHERE id = ?'
          ).bind(String(payload.sub)).first();
          if (customer?.status === 'active' && customer.member_id === payload.memberId) {
            const member = await env.DB.prepare(
              "SELECT display_name, status FROM website_members WHERE id = ?"
            ).bind(String(payload.memberId)).first();
            if (member?.status === 'active' && String(member.display_name || '').trim()) {
              return String(member.display_name).trim().replace(/[<>\\r\\n]/g, '').slice(0, 48) || 'Guest';
            }
          }
        }
      }
    } catch {
      // Invalid or expired member sessions are treated as guests.
    }
  }

  // Preserve recognition of existing CSP OTP customers that have been linked to a unified member.
  if (env.CSP_SESSION_SECRET) {
    try {
      const session = await readCustomerSession(request, env.CSP_SESSION_SECRET);
      if (session) {
        const customer = await env.DB.prepare(
          'SELECT status, member_id FROM csp_customers WHERE id = ? AND email = ?'
        ).bind(session.id, session.email).first();
        if (customer?.status === 'active' && customer.member_id) {
          const member = await env.DB.prepare(
            'SELECT display_name, status FROM website_members WHERE id = ?'
          ).bind(customer.member_id).first();
          if (member?.status === 'active' && String(member.display_name || '').trim()) {
            return String(member.display_name).trim().replace(/[<>\\r\\n]/g, '').slice(0, 48) || 'Guest';
          }
        }
      }
    } catch {
      // Visitors without a valid linked member session remain guests.
    }
  }
  return 'Guest';
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Activity storage is not configured.' }, 503);
  const body = await request.json().catch(() => ({})) as { visitorId?: string; tool?: string; path?: string };
  const visitorId = String(body.visitorId || '');
  if (!/^[a-zA-Z0-9-]{20,80}$/.test(visitorId)) return json({ success: false, error: 'Invalid visitor session.' }, 400);

  const tool = String(body.tool || 'Browsing Website').replace(/[<>\\r\\n]/g, '').trim().slice(0, 80) || 'Browsing Website';
  const rawPath = String(body.path || '/');
  const pagePath = rawPath.startsWith('/') ? rawPath.replace(/[<>\\r\\n]/g, '').slice(0, 180) : '/';
  const displayName = await getVerifiedMemberName(request, env);

  try {
    const visitorHash = await hashVisitorId(visitorId);
    await env.DB.prepare(
      'INSERT INTO site_live_activity (visitor_hash, display_name, tool_label, page_path, last_seen_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(visitor_hash) DO UPDATE SET display_name = excluded.display_name, tool_label = excluded.tool_label, page_path = excluded.page_path, last_seen_at = CURRENT_TIMESTAMP'
    ).bind(visitorHash, displayName, tool, pagePath).run();
    await env.DB.prepare("DELETE FROM site_live_activity WHERE last_seen_at < datetime('now', '-5 minutes')").run();
    return json({ success: true });
  } catch {
    return json({ success: false, error: 'Live activity storage is not ready. Apply migration 0017 first.' }, 503);
  }
}
