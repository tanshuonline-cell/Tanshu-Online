const PREVIEW_BUCKET = 'digital-seva-preview-docs';
type StorageEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SECRET_KEY?: string;
  DIGITAL_SEVA_STORAGE_BUCI?: string;
  DIGITAL_SEVA_STORAGE_BUCKET?: string;
  CF_PAGES_BRANCH?: string;
};

function bucketName(env: StorageEnv): string {
  // DIGITAL_SEVA_STORAGE_BUCI is the intentionally configured production
  // variable name. Keep BUCKET as a backwards-compatible alias.
  const configured = String(env.DIGITAL_SEVA_STORAGE_BUCI || env.DIGITAL_SEVA_STORAGE_BUCKET || '').trim();
  if (configured) return configured;
  if (String(env.CF_PAGES_BRANCH || '').toLowerCase() === 'main') {
    throw new Error('Production Digital Seva document storage bucket is not configured.');
  }
  return PREVIEW_BUCKET;
}

export interface StoredDocument {
  id: string;
  bookingId: string;
  documentType: string;
  objectKey: string;
  originalFileName: string;
  contentType: 'application/pdf' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  sha256: string;
}

function storageConfig(env: StorageEnv) {
  // Dashboard values are sometimes pasted with surrounding whitespace or
  // quotes. Normalize those harmless formatting characters before URL parsing.
  const configuredUrl = String(env.SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const base = configuredUrl.replace(/\/+$/, '');
  const key = String(env.SUPABASE_SECRET_KEY || '').trim();
  if (!base || !key) throw new Error('Private document storage is not configured.');

  let parsed: URL;
  try {
    parsed = new URL(base);
  } catch {
    throw new Error('Private document storage URL is invalid. Set SUPABASE_URL to https://<project-ref>.supabase.co without quotes or a path.');
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co') || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error('Private document storage URL is invalid. Set SUPABASE_URL to https://<project-ref>.supabase.co without quotes or a path.');
  }
  return { base: parsed.origin, key, bucket: bucketName(env) };
}

function objectUrl(base: string, bucket: string, objectKey: string) {
  const path = objectKey.split('/').map(encodeURIComponent).join('/');
  return `${base}/storage/v1/object/${bucket}/${path}`;
}

export async function uploadPrivateDocument(
  env: StorageEnv,
  objectKey: string,
  bytes: ArrayBuffer,
  contentType: string
): Promise<void> {
  const { base, key, bucket } = storageConfig(env);
  const response = await fetch(objectUrl(base, bucket, objectKey), {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': contentType, 'x-upsert': 'false', 'Cache-Control': 'no-store' },
    body: bytes
  });
  if (!response.ok) {
    console.error('Supabase document upload failed with status:', response.status);
    throw new Error(`Supabase Storage rejected the document upload (HTTP ${response.status}). Check the configured private bucket and its service-role access.`);
  }
}

export async function deletePrivateDocument(
  env: { SUPABASE_URL?: string; SUPABASE_SECRET_KEY?: string; DIGITAL_SEVA_STORAGE_BUCKET?: string; CF_PAGES_BRANCH?: string },
  objectKey: string
): Promise<void> {
  const { base, key, bucket } = storageConfig(env);
  const response = await fetch(objectUrl(base, bucket, objectKey), {
    method: 'DELETE',
    headers: { apikey: key, 'Cache-Control': 'no-store' }
  });
  if (!response.ok && response.status !== 404) {
    console.error('Supabase document deletion failed with status:', response.status);
    throw new Error('The stored document could not be deleted.');
  }
}

export async function createPrivateDocumentUrl(
  env: { SUPABASE_URL?: string; SUPABASE_SECRET_KEY?: string; DIGITAL_SEVA_STORAGE_BUCKET?: string; CF_PAGES_BRANCH?: string },
  objectKey: string,
  expiresIn = 60,
  downloadName?: string
): Promise<string> {
  const { base, key, bucket } = storageConfig(env);
  const path = objectKey.split('/').map(encodeURIComponent).join('/');
  const response = await fetch(`${base}/storage/v1/object/sign/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({ expiresIn, ...(downloadName ? { download: downloadName } : {}) })
  });
  if (!response.ok) {
    console.error('Supabase signed URL creation failed with status:', response.status);
    throw new Error('A secure document link could not be created.');
  }
  const data = await response.json() as { signedURL?: string };
  if (!data.signedURL) throw new Error('Supabase did not return a secure document link.');
  return data.signedURL.startsWith('http') ? data.signedURL : `${base}/storage/v1${data.signedURL.startsWith('/') ? data.signedURL : `/${data.signedURL}`}`;
}

export const DOCUMENT_BUCKET_NAME = PREVIEW_BUCKET;
