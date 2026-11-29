// Cloudflare Pages Function: POST /api/homepage-image-upload
// Admin-only upload endpoint for public homepage imagery. The Supabase secret key
// stays server-side; public bucket access is read-only for visitors.
interface Env {
  ADMIN_SECRET_TOKEN?: string;
  SUPABASE_URL?: string;
  SUPABASE_SECRET_KEY?: string;
  CF_PAGES_BRANCH?: string;
  HOMEPAGE_IMAGE_UPLOAD_ENABLED?: string;
}
const BUCKET = 'homepage-images';
const EXPECTED_PROJECT = 'yhfkcsdtkwxwmrtiktkn';
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

async function signature(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index++) difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return difference === 0;
}

async function isAdmin(request: Request, env: Env): Promise<boolean> {
  const secret = env.ADMIN_SECRET_TOKEN;
  if (!secret || secret.includes('YOUR_')) return false;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_admin_session=([^;]+)/);
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const token = bearer || (match ? decodeURIComponent(match[1]) : '');
  if (!token || token.length > 4096) return false;
  try {
    const [payload, supplied] = token.split('.');
    if (!payload || !supplied || !constantTimeEqual(await signature(payload, secret), supplied)) return false;
    const data = JSON.parse(atob(payload));
    return data.role === 'superadmin' && Boolean(data.exp) && data.exp > Date.now();
  } catch { return false; }
}

function validOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  return Boolean(origin) && origin === new URL(request.url).origin;
}

function matchesImageSignature(bytes: Uint8Array, mime: string): boolean {
  if (mime === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  if (mime === 'image/webp') return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  return false;
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  if (String(env.CF_PAGES_BRANCH || '').toLowerCase() === 'main' && env.HOMEPAGE_IMAGE_UPLOAD_ENABLED !== 'true') return json({ success: false, error: 'Homepage image upload is disabled for Production until explicitly enabled in Cloudflare Pages settings.' }, 403);
  if (!validOrigin(request)) return json({ success: false, error: 'Request origin was not accepted.' }, 403);
  if (!await isAdmin(request, env)) return json({ success: false, error: 'Admin login required.' }, 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return json({ success: false, error: 'Homepage image storage is not configured for this environment.' }, 503);

  let base: URL;
  try {
    base = new URL(env.SUPABASE_URL.trim().replace(/\/+$/, ''));
    if (base.protocol !== 'https:' || base.hostname !== EXPECTED_PROJECT + '.supabase.co' || base.pathname !== '/' || base.search || base.hash) throw new Error('invalid URL');
  } catch {
    return json({ success: false, error: 'Supabase project URL is invalid or does not match the approved Preview project.' }, 503);
  }

  const declaredLength = Number(request.headers.get('Content-Length') || 0);
  if (declaredLength > MAX_BYTES + 64 * 1024) return json({ success: false, error: 'Image must be 5 MB or smaller.' }, 413);
  let form: FormData;
  try { form = await request.formData(); } catch { return json({ success: false, error: 'A valid image upload is required.' }, 400); }
  const file = form.get('file');
  if (!(file instanceof File)) return json({ success: false, error: 'Choose an image file to upload.' }, 400);
  const extension = ALLOWED.get(file.type);
  if (!extension || file.size <= 0 || file.size > MAX_BYTES) return json({ success: false, error: 'Only JPG, PNG or WebP images up to 5 MB are allowed.' }, 400);

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesImageSignature(bytes, file.type)) return json({ success: false, error: 'The file content does not match its image type.' }, 400);

  const requestedKey = form.get('assetKey');
  if (requestedKey !== null && (typeof requestedKey !== 'string' || !/^[a-z0-9][a-z0-9._:-]{1,180}$/i.test(requestedKey))) return json({ success: false, error: 'Invalid media item key.' }, 400);
  const folder = typeof requestedKey === 'string' ? requestedKey.replace(/[^a-z0-9_-]/gi, '-') : 'homepage';
  const objectPath = 'homepage/' + folder + '/' + crypto.randomUUID() + '.' + extension;
  const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
  const uploadUrl = new URL('/storage/v1/object/' + BUCKET + '/' + encodedPath, base);
  const secret = env.SUPABASE_SECRET_KEY.trim();
  try {
    const uploaded = await fetch(uploadUrl.toString(), {
      method: 'POST',
      headers: {
        apikey: secret,
        'Content-Type': file.type,
        'Cache-Control': '31536000',
        'x-upsert': 'false',
      },
      body: bytes,
    });
    if (!uploaded.ok) {
      console.error('Homepage image upload failed with status:', uploaded.status);
      return json({ success: false, error: 'Supabase could not store this image. Check the Preview storage configuration.' }, 502);
    }
    const publicUrl = new URL('/storage/v1/object/public/' + BUCKET + '/' + encodedPath, base);
    return json({ success: true, url: publicUrl.toString(), path: objectPath });
  } catch (error) {
    console.error('Homepage image storage request failed:', error);
    return json({ success: false, error: 'Homepage image upload could not be completed.' }, 502);
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
}
