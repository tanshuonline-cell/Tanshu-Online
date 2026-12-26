import { cashfreeConfigured, cashfreeEnvironment, cashfreeFetch, type CashfreeEnv } from '../csp/_cashfree';

interface Env extends CashfreeEnv { DB?: any; }
const json = (data: unknown, status = 200, origin = '') => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type':'application/json', 'Cache-Control':'no-store', ...(origin ? { 'Access-Control-Allow-Origin':origin, 'Vary':'Origin' } : {}) }
});
function allowedOrigin(origin: string): boolean {
  return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)
    || origin === 'https://tanshuonline.com' || origin === 'https://www.tanshuonline.com';
}
export async function onRequestOptions({request}:{request:Request}) {
  const origin=request.headers.get('Origin')||'';
  if(!allowedOrigin(origin)) return new Response(null,{status:403});
  return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});
}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
  const origin=request.headers.get('Origin')||'';
  if(!allowedOrigin(origin)) return json({success:false,error:'Origin not allowed.'},403);
  if(!env.DB) return json({success:false,error:'Premium Guides database is unavailable.'},503,origin);
  const environment=cashfreeEnvironment(env);
  if(!cashfreeConfigured(env)||!environment) return json({success:false,error:'Cashfree credentials or branch-matched environment are not configured. Checkout is disabled.'},503,origin);
  try{
    const body=await request.json() as any;
    const guideId=String(body.guideId||'').trim();
    const contentType=body.contentType==='blog'?'blog':body.contentType==='video'?'video':'';
    if(contentType==='video') return json({success:false,error:'Video courses are coming soon. Checkout is not available yet.'},409,origin);
    const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
    const email=String(body.customerEmail||'').trim().slice(0,254);
    if(!guideId||!contentType||phone.length!==10) return json({success:false,error:'A valid guide, content type and 10-digit mobile number are required.'},400,origin);
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({success:false,error:'Enter a valid email address or leave it blank.'},400,origin);
    const guide=await env.DB.prepare('SELECT id, title, is_published, blog_enabled, blog_access_mode, blog_price_paise, video_enabled, video_access_mode, video_price_paise, video_source_url FROM premium_guides WHERE id=? LIMIT 1').bind(guideId).first();
    if(!guide||Number(guide.is_published)!==1) return json({success:false,error:'This guide is not currently available.'},404,origin);
    const enabled=contentType==='blog'?Number(guide.blog_enabled)===1:Number(guide.video_enabled)===1;
    const mode=contentType==='blog'?guide.blog_access_mode:guide.video_access_mode;
    const amountPaise=Number(contentType==='blog'?guide.blog_price_paise:guide.video_price_paise);
    if(!enabled||mode!=='paid'||!Number.isSafeInteger(amountPaise)||amountPaise<100) return json({success:false,error:'This content is not configured for paid checkout.'},409,origin);
    if(contentType==='video'){
      const lessonCount=await env.DB.prepare('SELECT COUNT(*) AS total, SUM(is_published) AS published FROM premium_guide_video_lessons WHERE guide_id=?').bind(guideId).first();
      const hasPublishedLessons=Number(lessonCount?.published||0)>0;
      const hasLegacyVideo=Number(lessonCount?.total||0)===0&&Boolean(guide.video_source_url);
      if(!hasPublishedLessons&&!hasLegacyVideo) return json({success:false,error:'This paid course has no published video lessons yet.'},409,origin);
    }
    const orderId='PG_'+crypto.randomUUID().replace(/-/g,'').toUpperCase();
    const amount=amountPaise/100;
    const customerDetails:any={customer_id:'pg_'+phone,customer_phone:phone};
    if(email) customerDetails.customer_email=email;
    const cf=await cashfreeFetch(env,'/orders',{method:'POST',body:JSON.stringify({
      order_id:orderId, order_amount:amount, order_currency:'INR',
      customer_details:customerDetails,
      order_note:('Premium Guide '+contentType+' - '+String(guide.title)).slice(0,250),
      order_meta:{return_url:origin+'/?pg_order_id={order_id}'}
    })});
    if(String(cf.order_id||'')!==orderId||!cf.payment_session_id) throw new Error('Cashfree did not return the expected order and payment session.');
    await env.DB.prepare(`INSERT INTO premium_guide_orders
      (order_id,cf_order_id,guide_id,content_type,amount_paise,currency,customer_phone,customer_email,payment_session_id,order_status)
      VALUES(?,?,?,?,?,'INR',?,?,?,'PENDING')`)
      .bind(orderId,String(cf.cf_order_id||cf.order_id),guideId,contentType,amountPaise,phone,email||null,String(cf.payment_session_id)).run();
    return json({success:true,orderId,paymentSessionId:String(cf.payment_session_id),amount,currency:'INR',environment:environment.toLowerCase()},200,origin);
  }catch(error){
    return json({success:false,error:error instanceof Error?error.message:'Unable to create Cashfree order.'},500,origin);
  }
}
