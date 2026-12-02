interface Env {
  DB?: any;
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });

export async function onRequestGet({ env }: { request: Request; env: Env }): Promise<Response> {
  if (!env.DB) return json({ success: false, total: 0, users: [], error: 'Activity storage is not configured.' }, 503);
  try {
    await env.DB.prepare("DELETE FROM site_live_activity WHERE last_seen_at < datetime('now', '-5 minutes')").run();
    const rows = await env.DB.prepare(
      'SELECT display_name, tool_label, page_path, last_seen_at FROM site_live_activity ORDER BY last_seen_at DESC LIMIT 100'
    ).all();
    const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM site_live_activity').first();
    // Public activity contains only the Google profile display name (or Guest) and a broad tool label.
    // Email addresses, phone numbers, member IDs and account details are never returned.
    const users = (rows.results || []).map((row: any) => ({
      display_name: String(row.display_name || 'Guest').trim() || 'Guest',
      tool_label: String(row.tool_label || 'Browsing Website'),
      page_path: String(row.page_path || '/'),
      last_seen_at: String(row.last_seen_at || ''),
    }));
    return json({ success: true, total: Number(count?.total || 0), users });
  } catch {
    return json({ success: false, total: 0, users: [], error: 'Live activity is not ready. Apply migration 0017 first.' }, 503);
  }
}
