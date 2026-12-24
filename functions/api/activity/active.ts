const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200, headers });

// Temporarily disabled: do not read or clean site_live_activity in D1.
export async function onRequestGet(): Promise<Response> {
  return json({ success: true, total: 0, users: [], disabled: true });
}
