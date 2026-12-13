interface Env {
  DB?: any;
  CASHFREE_APP_ID?: string;
  CASHFREE_SECRET_KEY?: string;
  CASHFREE_ENVIRONMENT?: string;
  CONTACT_SESSION_SECRET?: string;
  CSP_SESSION_SECRET?: string;
}

const COURSE_TITLES: Record<string, string> = {
  'yt-channel': 'YouTube Channel Create से Monetization और Payment Setup तक',
  'yt-video': 'YouTube Video Creation',
  'yt-seo': 'YouTube SEO, Growth & Monetization',
  kinemaster: 'KineMaster Complete Video Editing Course',
  capcut: 'CapCut Complete Video Editing Course',
  'edit-combo': 'KineMaster + CapCut Combo Course',
  'ai-web': 'AI की मदद से Website बनाना सीखें',
  'ai-app': 'AI Application Development Course',
  'ai-software': 'AI Software Development Course',
  'web-app': 'Website + Application Development Combo',
  'web-soft': 'Website + Software Development Combo',
  'mobile-security': 'Mobile Security, Hacking Awareness & Recovery',
  'data-recovery': 'Deleted Photos, Contacts & Data Recovery Guide',
  'jio-guide': 'Jio Usage Statement और Call History Guide',
  whatsapp: 'WhatsApp Security, Hacked Account Recovery & Protection',
  'digital-business': 'Digital Business & Online Earning Skills',
  'all-courses': 'All Courses Pass – Complete Academy',
};

const DEFAULT_PRICES: Record<string, number> = {
  'yt-channel': 199, 'yt-video': 299, 'yt-seo': 299,
  kinemaster: 49, capcut: 49, 'edit-combo': 99,
  'ai-web': 199, 'ai-app': 299, 'ai-software': 399,
  'web-app': 399, 'web-soft': 499, 'mobile-security': 199,
  'data-recovery': 149, 'jio-guide': 99, whatsapp: 149,
  'digital-business': 499,
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function getVerifiedMember(request: Request, env: Env) {
  if (!env.DB) return null;
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)tanshu_contact_session=([^;]+)/);
  if (!match) return null;
  const secret = env.CONTACT_SESSION_SECRET || env.CSP_SESSION_SECRET || '';
  if (!secret) return null;
  try {
    const parts = decodeURIComponent(match[1]).split('.');
    if (parts.length !== 2) return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(parts[0]));
    const expected = Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
    if (expected !== parts[1]) return null;
    const payload = JSON.parse(atob(parts[0]));
    if (!payload.memberId || !payload.exp || payload.exp < Date.now()) return null;
    const member = await env.DB.prepare('SELECT id, email, display_name, status FROM website_members WHERE id = ?').bind(payload.memberId).first();
    if (!member || member.status !== 'active' || String(member.email).toLowerCase() !== String(payload.email).toLowerCase()) return null;
    return { id: String(member.id), email: String(member.email), name: String(member.display_name || '') };
  } catch { return null; }
}

async function readCoursePrice(db: any, courseId: string): Promise<number | null> {
  const row = await db.prepare("SELECT published_json FROM site_media_assets WHERE asset_key = 'academy.pricing'").first();
  let pricing: any = {};
  try { pricing = row?.published_json ? JSON.parse(row.published_json) : {}; } catch { pricing = {}; }
  let custom: unknown;
  if (courseId === 'all-courses') custom = pricing.allCoursesPrice;
  else if (['edit-combo', 'web-app', 'web-soft'].includes(courseId)) custom = pricing.comboPrices?.[courseId];
  else custom = pricing.coursePrices?.[courseId];
  const value = typeof custom === 'number' && Number.isFinite(custom) && custom > 0 ? custom : (courseId === 'all-courses' ? null : DEFAULT_PRICES[courseId]);
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 100000 ? value : null;
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const member = await getVerifiedMember(request, env);
    if (!member) return json({ success: false, requiresSignIn: true, error: 'Please sign in with your verified Google Gmail account.' }, 401);
    if (!env.DB) return json({ success: false, error: 'Academy checkout database is not configured. Apply migration 0024.' }, 503);
    if (!env.CASHFREE_APP_ID || !env.CASHFREE_SECRET_KEY || env.CASHFREE_APP_ID.includes('YOUR_')) {
      return json({ success: false, error: 'Cashfree checkout credentials are not configured in this Preview environment.' }, 503);
    }

    const body = await request.json().catch(() => ({})) as { courseId?: string; customerPhone?: string };
    const courseId = String(body.courseId || '');
    if (!/^[a-z0-9-]{2,50}$/.test(courseId)) return json({ success: false, error: 'Invalid Academy course.' }, 400);
    if (courseId !== 'mobile-security') return json({ success: false, error: 'यह Academy course अभी खरीदारी के लिए उपलब्ध नहीं है। फिलहाल केवल Mobile Security course सक्रिय है।' }, 403);
    const title = COURSE_TITLES[courseId] || ('Academy Course: ' + courseId);
    const phone = String(body.customerPhone || '').replace(/\D/g, '').slice(-10);
    if (phone.length !== 10) return json({ success: false, error: 'Please enter a valid 10-digit mobile number.' }, 400);

    const activeAccess = await env.DB.prepare(
      "SELECT order_id, expires_at FROM academy_course_access WHERE member_id = ? AND course_id IN (?, 'all-courses') AND is_revoked = 0 AND expires_at > CURRENT_TIMESTAMP ORDER BY CASE WHEN course_id = ? THEN 0 ELSE 1 END LIMIT 1"
    ).bind(member.id, courseId, courseId).first();
    if (activeAccess) return json({ success: false, alreadyPurchased: true, expiresAt: activeAccess.expires_at, error: 'This course already has active access on your Gmail account.' }, 409);

    const baseAmount = await readCoursePrice(env.DB, courseId);
    if (baseAmount === null) return json({ success: false, error: 'This course is not currently available for purchase.' }, 400);
    const gstAmount = Math.round(baseAmount * 18) / 100;
    const totalAmount = Math.round((baseAmount + gstAmount) * 100) / 100;
    const orderId = 'TANSHU_ACAD_' + Date.now() + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
    const requestHost = new URL(request.url).hostname.toLowerCase();
    const isProduction = requestHost === 'tanshu-online.pages.dev' && env.CASHFREE_ENVIRONMENT === 'PRODUCTION';
    const cashfreeUrl = isProduction ? 'https://api.cashfree.com/pg/orders' : 'https://sandbox.cashfree.com/pg/orders';
    const origin = new URL(request.url).origin;
    const payload = {
      order_id: orderId,
      order_amount: totalAmount,
      order_currency: 'INR',
      customer_details: {
        customer_id: member.id.slice(0, 50),
        customer_phone: phone,
        customer_email: member.email,
        customer_name: member.name || 'Tanshu Academy Member',
      },
      order_meta: {
        return_url: origin + '/academy?academy_order_id={order_id}&academy_course_id=' + encodeURIComponent(courseId) + '&academy_payment=verify',
        notify_url: origin + '/api/academy/webhook',
      },
      order_note: 'Tanshu Online Academy course: ' + title,
    };
    const cfResponse = await fetch(cashfreeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-version': '2023-08-01', 'x-client-id': env.CASHFREE_APP_ID, 'x-client-secret': env.CASHFREE_SECRET_KEY },
      body: JSON.stringify(payload),
    });
    const cfData: any = await cfResponse.json().catch(() => ({}));
    if (!cfResponse.ok || !cfData.payment_session_id) return json({ success: false, error: cfData.message || 'Cashfree could not create the payment order.' }, cfResponse.status || 502);

    await env.DB.prepare(
      "INSERT INTO academy_payment_orders (order_id, member_id, course_id, course_title, base_amount, gst_amount, total_amount, currency, cf_order_id, payment_session_id, order_status) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, 'PENDING')"
    ).bind(orderId, member.id, courseId, title, baseAmount, gstAmount, totalAmount, cfData.cf_order_id ? String(cfData.cf_order_id) : null, cfData.payment_session_id).run();

    return json({ success: true, orderId, paymentSessionId: cfData.payment_session_id, baseAmount, gstAmount, totalAmount, currency: 'INR', courseId, environment: isProduction ? 'PRODUCTION' : 'SANDBOX' });
  } catch (error) {
    console.error('Academy order creation failed:', error);
    return json({ success: false, error: 'Could not create a secure Academy checkout. Please try again.' }, 500);
  }
}
