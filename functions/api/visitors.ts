interface Env {
  DB?: any;
}

const json = (data: unknown, status = 200, cacheControl = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cacheControl },
  });

// Fallback cache for local development or runtimes where the edge Cache API is unavailable.
let cachedTotal: number | null = null;
let cachedAt = 0;
const TOTAL_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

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

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, total: 0, error: 'Visitor storage is not configured.' }, 503);
  try {
    // Cache the displayed total at Cloudflare's edge for 12 hours, so page loads
    // do not repeatedly execute COUNT(*) against D1. Visitor POST tracking stays live.
    const edgeCache = (globalThis as typeof globalThis & { caches?: CacheStorage & { default?: Cache } }).caches?.default;
    const cacheKey = new Request(new URL('/api/visitors', request.url).toString(), { method: 'GET' });
    if (edgeCache) {
      const cached = await edgeCache.match(cacheKey);
      if (cached) return cached;
    }

    const total = await getTotal(env.DB);
    const response = json({ success: true, total }, 200, 'public, max-age=43200');
    if (edgeCache) await edgeCache.put(cacheKey, response.clone());
    return response;
  } catch {
    return json({ success: false, total: 0, error: 'Apply migration 0018 before enabling the visitor counter.' }, 503);
  }
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, error: 'Visitor storage is not configured.' }, 503);
  const body = await request.json().catch(() => ({})) as { visitorId?: string };
  const visitorId = String(body.visitorId || '');
  if (!/^[a-zA-Z0-9-]{20,80}$/.test(visitorId)) return json({ success: false, error: 'Invalid visitor session.' }, 400);
  try {
    const visitorHash = await hashVisitorId(visitorId);
    await env.DB.prepare(
      'INSERT INTO site_unique_visitors (visitor_hash, first_seen_at, last_seen_at) VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT(visitor_hash) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP'
    ).bind(visitorHash).run();
    // Do not run COUNT(*) on every visit. The visible counter reads the cached GET endpoint.
    return json({ success: true });
  } catch {
    return json({ success: false, error: 'Visitor counter storage is not ready. Apply migration 0018 first.' }, 503);
  }
}
