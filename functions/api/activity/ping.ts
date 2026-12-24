const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200, headers });

// Temporarily disabled: accept legacy requests without writing heartbeats to D1.
export async function onRequestPost(): Promise<Response> {
  return json({ success: true, disabled: true });
}
