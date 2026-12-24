interface Env {
  DB?: any;
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

// COUNT(*) is cached briefly per warm isolate so repeated visitor polls do not rescan the table.
let cachedTotal: number | null = null;
let cachedAt = 0;
const TOTAL_CACHE_TTL_MS = 60000;

async function hashVisitorId(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function getTotal(DB: any): Promise<number> {
  const now = Date.now();
  if (cachedTotal !== null && now - cachedAt < TOTAL_CACHE_TTL_MS) return cachedTotal;
  const row = await DB.prepare('SELECT COUNT(*) AS total FROM site_unique_visitors').first();
  cachedTotal = Number(row?.total || 0);
  cachedAt = Date.now();
  return cachedTotal;
}

export async function onRequestGet({ env }: { env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, total: 0, error: 'Visitor storage is not configured.' }, 503);
  try {
    return json({ success: true, total: await getTotal(env.DB) });
  } catch {
    return json({ success: false, total: 0, error: 'Apply migration 0018 before enabling the visitor counter.' }, 503);
  }
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, total: 0, error: 'Visitor storage is not configured.' }, 503);
  const body = await request.json().catch(() => ({})) as { visitorId?: string };
  const visitorId = String(body.visitorId || '');
  if (!/^[a-zA-Z0-9-]{20,80}$/.test(visitorId)) return json({ success: false, total: 0, error: 'Invalid visitor session.' }, 400);
  try {
    const visitorHash = await hashVisitorId(visitorId);
    await env.DB.prepare(
      'INSERT INTO site_unique_visitors (visitor_hash, first_seen_at, last_seen_at) VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT(visitor_hash) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP'
    ).bind(visitorHash).run();
    return json({ success: true, total: await getTotal(env.DB) });
  } catch {
    return json({ success: false, total: 0, error: 'Visitor counter storage is not ready. Apply migration 0018 first.' }, 503);
  }
}
