import { readCustomerSession } from '../csp/_auth';

interface Env {
  DB?: any;
  CSP_SESSION_SECRET?: string;
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

async function hashVisitorId(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

function displayLabel(email: string): string {
  const local = email.split('@')[0].replace(/[._+-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!local) return 'Signed-in Customer';
  return local.slice(0, 32).replace(/\b\p{L}/gu, char => char.toUpperCase());
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Activity storage is not configured.' }, 503);
  const body = await request.json().catch(() => ({})) as { visitorId?: string; tool?: string; path?: string };
  const visitorId = String(body.visitorId || '');
  if (!/^[a-zA-Z0-9-]{20,80}$/.test(visitorId)) return json({ success: false, error: 'Invalid visitor session.' }, 400);

  const tool = String(body.tool || 'Browsing Website').replace(/[<>\r\n]/g, '').trim().slice(0, 80) || 'Browsing Website';
  const pagePath = String(body.path || '/').startsWith('/') ? String(body.path || '/').slice(0, 180) : '/';
  let displayName = 'Guest User';
  if (env.CSP_SESSION_SECRET) {
    try {
      const session = await readCustomerSession(request, env.CSP_SESSION_SECRET);
      if (session) {
        const customer = await env.DB.prepare('SELECT email, status FROM csp_customers WHERE id = ?').bind(session.id).first();
        if (customer?.status === 'active' && customer.email) displayName = displayLabel(String(customer.email));
      }
    } catch {
      // Visitors without a valid customer session remain anonymous.
    }
  }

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
