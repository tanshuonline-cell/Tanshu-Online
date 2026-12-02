interface Env { GOOGLE_CLIENT_ID?: string; }
export async function onRequestGet({ env }: { env: Env }): Promise<Response> {
  return new Response(JSON.stringify({ success: true, googleConfigured: Boolean(env.GOOGLE_CLIENT_ID), googleClientId: env.GOOGLE_CLIENT_ID || null }), {
    status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
}
