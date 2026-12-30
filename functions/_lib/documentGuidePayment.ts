export type DocumentGuideId = 'address-update' | 'father-name-update' | 'co-update';
export const DOCUMENT_GUIDE_CATALOG: Record<DocumentGuideId, { title: string; amount: number }> = {
  'address-update': { title: 'Document-wise Address Update', amount: 29 },
  'father-name-update': { title: 'Document-wise Father Name Update', amount: 49 },
  'co-update': { title: 'Document-wise C/O Update', amount: 99 },
};

export const documentGuideJsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, private',
  'X-Content-Type-Options': 'nosniff',
};

export function documentGuideJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: documentGuideJsonHeaders });
}

export function normalizeDocumentGuidePhone(value: unknown): string {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

export function normalizeDocumentGuideName(value: unknown): string {
  return String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
}

export function cashfreeOrdersBase(env: { CASHFREE_ENVIRONMENT?: string }): string {
  return env.CASHFREE_ENVIRONMENT === 'PRODUCTION'
    ? 'https://api.cashfree.com/pg/orders/'
    : 'https://sandbox.cashfree.com/pg/orders/';
}

export async function getDocumentGuideCashfreeSnapshot(
  base: string,
  orderId: string,
  env: { CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string },
  expectedAmount: number,
) {
  const headers = {
    'x-api-version': '2023-08-01',
    'x-client-id': env.CASHFREE_APP_ID || '',
    'x-client-secret': env.CASHFREE_SECRET_KEY || '',
  };
  const orderResponse = await fetch(base + encodeURIComponent(orderId), { headers });
  const order = await orderResponse.json().catch(() => ({})) as any;
  if (orderResponse.status === 404) return { order, attempts: [], successfulPayment: null, status: 'ORDER_NOT_FOUND' as const };
  if (!orderResponse.ok || String(order.order_id || '') !== orderId) throw new Error('Cashfree order verification unavailable');
  const amountMatches = Math.abs(Number(order.order_amount) - expectedAmount) <= 0.01;
  const currencyMatches = String(order.order_currency || '').toUpperCase() === 'INR';
  if (!amountMatches || !currencyMatches) return { order, attempts: [], successfulPayment: null, status: 'ORDER_DETAILS_MISMATCH' as const };
  const paymentsResponse = await fetch(base + encodeURIComponent(orderId) + '/payments', { headers });
  const payments = await paymentsResponse.json().catch(() => null) as any;
  if (!paymentsResponse.ok || !Array.isArray(payments)) throw new Error('Cashfree payment attempts could not be verified');
  const attempts = payments.filter((p: any) => String(p.order_id || orderId) === orderId).map((p: any) => ({
    cfPaymentId: p.cf_payment_id ? String(p.cf_payment_id) : null,
    status: String(p.payment_status || 'UNKNOWN').toUpperCase(),
    paymentTime: p.payment_time || null,
    amount: Number(p.payment_amount ?? p.order_amount ?? 0),
    currency: String(p.payment_currency || p.order_currency || 'INR').toUpperCase(),
  }));
  const successfulPayment = attempts.find((p: any) => p.status === 'SUCCESS' && Math.abs(p.amount - expectedAmount) <= 0.01 && p.currency === 'INR') || null;
  const orderStatus = String(order.order_status || '').toUpperCase();
  if (orderStatus === 'PAID' && successfulPayment) return { order, attempts, successfulPayment, status: 'PAID_CONFIRMED' as const };
  if (orderStatus === 'PAID' || attempts.some((p: any) => p.status === 'SUCCESS')) return { order, attempts, successfulPayment: null, status: 'ORDER_DETAILS_MISMATCH' as const };
  if (attempts.some((p: any) => p.status === 'PENDING')) return { order, attempts, successfulPayment: null, status: 'PENDING' as const };
  if (['EXPIRED', 'TERMINATED'].includes(orderStatus)) return { order, attempts, successfulPayment: null, status: orderStatus as 'EXPIRED' | 'TERMINATED' };
  if (attempts.length && attempts.every((p: any) => ['FAILED', 'USER_DROPPED', 'VOID', 'CANCELLED'].includes(p.status))) return { order, attempts, successfulPayment: null, status: 'TERMINAL_ATTEMPTS_ACTIVE' as const };
  return { order, attempts, successfulPayment: null, status: orderStatus === 'ACTIVE' ? 'ACTIVE' as const : 'UNKNOWN' as const };
}

export const DOCUMENT_GUIDE_ACCESS_DAYS = 365;
export function documentGuideExpiry(paidAt: string): string {
  const paidTime = new Date(paidAt).getTime();
  const start = Number.isFinite(paidTime) ? paidTime : Date.now();
  return new Date(start + DOCUMENT_GUIDE_ACCESS_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

export async function signDocumentGuideSession(phone: string, guideId: string, secret: string): Promise<string> {
  const payload = btoa(JSON.stringify({ p: phone, g: guideId, exp: Date.now() + DOCUMENT_GUIDE_ACCESS_DAYS * 24 * 60 * 60 * 1000 }));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const hex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
  return payload + '.' + hex;
}
export async function verifyDocumentGuideSession(token: string, secret: string, guideId: string): Promise<string | null> {
  try {
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const bytes = new Uint8Array(signature.match(/.{2}/g)?.map(part => parseInt(part, 16)) || []);
    const valid = await crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(payload));
    if (!valid) return null;
    const data = JSON.parse(atob(payload));
    if (data.g !== guideId || !data.p || Number(data.exp) < Date.now()) return null;
    return String(data.p);
  } catch { return null; }
}

export async function terminateDocumentGuideOrder(base: string, orderId: string, env: { CASHFREE_APP_ID?: string; CASHFREE_SECRET_KEY?: string }): Promise<'TERMINATED' | 'PAID' | 'UNCONFIRMED'> {
  const headers = { 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID || '', 'x-client-secret': env.CASHFREE_SECRET_KEY || '', 'Content-Type': 'application/json' };
  try {
    const response = await fetch(base + encodeURIComponent(orderId), { method: 'PATCH', headers, body: JSON.stringify({ order_status: 'TERMINATE' }) });
    if (!response.ok) return 'UNCONFIRMED';
    for (let poll = 0; poll < 7; poll++) {
      if (poll) await new Promise(resolve => setTimeout(resolve, 1000));
      const check = await fetch(base + encodeURIComponent(orderId), { headers });
      const data = await check.json().catch(() => ({})) as any;
      if (!check.ok || String(data.order_id || '') !== orderId) return 'UNCONFIRMED';
      const status = String(data.order_status || '').toUpperCase();
      if (status === 'PAID') return 'PAID';
      if (status === 'TERMINATED') return 'TERMINATED';
      if (!['ACTIVE', 'TERMINATION_REQUESTED'].includes(status)) return 'UNCONFIRMED';
    }
  } catch { return 'UNCONFIRMED'; }
  return 'UNCONFIRMED';
}
