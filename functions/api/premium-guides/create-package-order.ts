import { cashfreeConfigured, cashfreeEnvironment, cashfreeFetch, type CashfreeEnv } from '../csp/_cashfree';
import { PREMIUM_GUIDE_PRICING, type PremiumGuidePackageType } from './_pricing';

interface Env extends CashfreeEnv { DB?: any; PREMIUM_GUIDES_DB?: any; }
const json=(data:unknown,status=200,origin='')=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})}});
function allowedOrigin(origin:string){return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)||origin==='https://tanshuonline.com'||origin==='https://www.tanshuonline.com';}
export async function onRequestOptions({request}:{request:Request}){const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});}

async function hasEntitlement(db:any,legacyDb:any,phone:string,guideId:string,entitlement:'written'|'audio'|'video'){
 const current=await db.prepare('SELECT id FROM premium_guide_entitlements WHERE customer_phone=? AND guide_id=? AND entitlement=? AND is_revoked=0 LIMIT 1').bind(phone,guideId,entitlement).first();
 if(current)return true;
 const legacyType=entitlement==='written'?'blog':entitlement==='video'?'video':null;
 if(!legacyType)return false;
 const legacy=await legacyDb.prepare('SELECT a.id FROM premium_guide_access a JOIN premium_guide_orders o ON o.order_id=a.order_id WHERE a.customer_phone=? AND a.guide_id=? AND a.content_type=? AND a.is_revoked=0 AND o.order_status=? LIMIT 1').bind(phone,guideId,legacyType,'PAID').first();
 if(legacy)return true;
 const legacyPackage=await legacyDb.prepare('SELECT id FROM premium_guide_entitlements WHERE customer_phone=? AND guide_id=? AND entitlement=? AND is_revoked=0 LIMIT 1').bind(phone,guideId,entitlement).first();
 return Boolean(legacyPackage);
}
async function hasPublishedVideo(db:any,guideId:string){
 try{const row=await db.prepare('SELECT COUNT(*) AS total FROM premium_guide_video_lessons WHERE guide_id=? AND is_published=1').bind(guideId).first();return Number(row?.total||0)>0;}
 catch{return false;}
}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
 const origin=request.headers.get('Origin')||'';
 if(!allowedOrigin(origin))return json({success:false,error:'Origin not allowed.'},403);
 const db=env.DB;
 const catalogueDb=env.PREMIUM_GUIDES_DB;
 if(!db||!catalogueDb)return json({success:false,error:'Main payment database or Premium Guides catalogue is unavailable.'},503,origin);
 try{await db.prepare('SELECT customer_name,terms_policy_version,refund_policy_version FROM premium_guide_package_orders LIMIT 1').first();}
 catch{return json({success:false,code:'MAIN_DB_MIGRATION_REQUIRED',error:'The additive main Tanshu Online Preview database migration 0034 is required before checkout. No Cashfree order was created.'},503,origin);}
 const environment=cashfreeEnvironment(env);
 if(!cashfreeConfigured(env)||!environment)return json({success:false,error:'Cashfree credentials or branch-matched environment are not configured. Checkout is disabled.'},503,origin);
 try{
  const body=await request.json() as any;
  const guideLookup=String(body.guideId||'').trim();
  const packageType=String(body.packageType||'') as PremiumGuidePackageType;
  const customerName=String(body.customerName||'').trim().replace(/\s+/g,' ').slice(0,120);
  const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
  const termsAccepted=body.termsAccepted===true&&String(body.termsPolicyVersion||'')==='premium-guide-terms-2026-12-28-v2';
  const refundAccepted=body.refundPolicyAccepted===true&&String(body.refundPolicyVersion||'')==='premium-guide-refund-2026-12-28-v1';
  const email=String(body.customerEmail||'').trim().slice(0,254);
  if(!guideLookup||packageType!=='written_audio'||!customerName||phone.length!==10||!termsAccepted||!refundAccepted)return json({success:false,error:'Enter your name and 10-digit mobile number, and accept both the Terms and Refund Policy.'},400,origin);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({success:false,error:'Enter a valid email address or leave it blank.'},400,origin);
  const guide=await catalogueDb.prepare('SELECT id,title,is_published,blog_enabled,blog_access_mode,blog_price_paise,video_enabled,video_access_mode FROM premium_guides WHERE id=? OR slug=? LIMIT 1').bind(guideLookup,guideLookup).first();
  if(!guide||Number(guide.is_published)!==1)return json({success:false,error:'This guide is not currently available in the Preview catalogue. Publish its guide record before checkout.'},404,origin);
  const guideId=String(guide.id);
  const price=PREMIUM_GUIDE_PRICING[packageType];
  if(Number(guide.blog_enabled)!==1||guide.blog_access_mode!=='paid'||Number(guide.blog_price_paise)!==price.amountPaise)return json({success:false,error:'Written Guide price or availability does not match the approved ₹49 checkout. Please contact support.'},409,origin);
  const hasWritten=await hasEntitlement(db,catalogueDb,phone,guideId,'written');
  if(hasWritten)return json({success:false,code:'ALREADY_OWNED',error:'Written Guide is already owned. Restore your previous purchase instead of paying again.'},409,origin);
  // Reuse an existing Cashfree order for this buyer/guide before creating a new charge.
  // This catches successful payments whose browser return or local verification was interrupted.
  const normalizedName=customerName.toLocaleLowerCase('en-IN');
  const {results:priorOrders}=await db.prepare(`SELECT order_id,cf_order_id,amount_paise,package_type,payment_session_id,customer_name,order_status
    FROM premium_guide_package_orders
    WHERE customer_phone=? AND guide_id=? AND package_type=?
      AND order_status IN ('PENDING','FAILED','USER_DROPPED','PAID')
    ORDER BY created_at DESC LIMIT 10`).bind(phone,guideId,packageType).all();
  // Protect older purchases in the legacy store before creating a new charge.
  // A recorded paid or unresolved legacy order must be restored/reviewed first.
  const {results:legacyOrders}=await catalogueDb.prepare(`SELECT order_id,order_status FROM premium_guide_package_orders
    WHERE customer_phone=? AND guide_id=? AND package_type=?
      AND order_status IN ('PENDING','PAID') ORDER BY created_at DESC LIMIT 5`).bind(phone,guideId,packageType).all();
  const legacyPaid=(legacyOrders||[]).find((o:any)=>String(o.order_status)==='PAID');
  if(legacyPaid)return json({success:false,code:'ALREADY_PAID',orderId:String(legacyPaid.order_id),error:'An earlier Premium Guides purchase is already marked paid. Restore that purchase; do not pay again.'},409,origin);
  const legacyPending=(legacyOrders||[]).find((o:any)=>String(o.order_status)==='PENDING');
  if(legacyPending)return json({success:false,code:'EXISTING_ORDER_REVIEW',orderId:String(legacyPending.order_id),error:'An earlier payment attempt is still pending in the legacy store. Restore or contact support before creating another charge.'},409,origin);
  const priorChecks:any[]=[];
  // Inspect every previous order before resuming any session. A paid older order
  // must win over a newer pending attempt so a second charge cannot be started.
  for(const priorOrder of priorOrders||[]){
   let priorCashfree:any,priorAttempts:any;
   try{[priorCashfree,priorAttempts]=await Promise.all([cashfreeFetch(env,'/orders/'+encodeURIComponent(String(priorOrder.order_id))),cashfreeFetch(env,'/orders/'+encodeURIComponent(String(priorOrder.order_id))+'/payments')]);}
   catch{return json({success:false,code:'EXISTING_ORDER_VERIFY_FAILED',error:'A previous payment attempt exists but its status could not be confirmed. Use Restore or contact support before paying again.'},409,origin);}
   const cfStatus=String(priorCashfree.order_status||'').toUpperCase();
   const priorSuccess=(Array.isArray(priorAttempts)?priorAttempts:[]).find((p:any)=>String(p.payment_status||'').toUpperCase()==='SUCCESS'&&Math.round(Number(p.payment_amount)*100)===Number(priorOrder.amount_paise)&&String(p.payment_currency||'INR').toUpperCase()==='INR');
   priorChecks.push({priorOrder,cfStatus,priorSuccess});
  }
  for(const check of priorChecks){
   const {priorOrder,cfStatus,priorSuccess}=check;
   if(cfStatus==='PAID'){
    if(Number(priorOrder.amount_paise)!==price.amountPaise)return json({success:false,code:'PAYMENT_REVIEW_REQUIRED',orderId:String(priorOrder.order_id),error:'A previous order is paid but its amount differs from the currently approved price. Do not pay again; contact support.'},409,origin);
    if(!priorSuccess||!priorSuccess.cf_payment_id)return json({success:false,code:'PAYMENT_REVIEW_REQUIRED',orderId:String(priorOrder.order_id),error:'Cashfree reports this earlier order as paid. Do not pay again; use Restore or contact support while the payment reference is checked.'},409,origin);
    const paymentId=String(priorSuccess.cf_payment_id);const entitlements=PREMIUM_GUIDE_PRICING[packageType].entitlements;const writes:any[]=[
     db.prepare("UPDATE premium_guide_package_orders SET order_status='PAID',cf_payment_id=?,payment_method=?,raw_verification_json=?,updated_at=CURRENT_TIMESTAMP WHERE order_id=?")
      .bind(paymentId,String(priorSuccess.payment_group||priorSuccess.payment_method||'Cashfree'),JSON.stringify({order_status:cfStatus,cf_payment_id:paymentId,payment_status:priorSuccess.payment_status}),String(priorOrder.order_id))
    ];
    for(const entitlement of entitlements)writes.push(db.prepare(`INSERT INTO premium_guide_entitlements (id,customer_phone,customer_email,guide_id,entitlement,source_order_id,is_revoked)
      VALUES(?,?,?,?,?,?,0) ON CONFLICT(source_order_id,entitlement) DO NOTHING`).bind(crypto.randomUUID(),phone,email||null,guideId,entitlement,String(priorOrder.order_id)));
    await db.batch(writes);
    return json({success:false,code:'ALREADY_PAID',orderId:String(priorOrder.order_id),error:'A previous payment is already successful. Restore access; do not pay again.'},409,origin);
   }
   if(String(priorOrder.order_status)==='PAID'&&cfStatus!=='PAID')return json({success:false,code:'PAYMENT_REVIEW_REQUIRED',orderId:String(priorOrder.order_id),error:'A previous order is recorded as paid but Cashfree status needs review. Do not pay again; contact support or use Restore.'},409,origin);
  }
  for(const check of priorChecks){
   const {priorOrder,cfStatus}=check;
   if(['EXPIRED','TERMINATED'].includes(cfStatus)){
    await db.prepare("UPDATE premium_guide_package_orders SET order_status='EXPIRED',updated_at=CURRENT_TIMESTAMP WHERE order_id=?").bind(String(priorOrder.order_id)).run();
    continue;
   }
   if(Number(priorOrder.amount_paise)!==price.amountPaise)return json({success:false,code:'PAYMENT_REVIEW_REQUIRED',orderId:String(priorOrder.order_id),error:'A previous payment attempt has a different amount. Do not pay again; contact support.'},409,origin);
   const priorBuyerName=String(priorOrder.customer_name||'').trim().toLocaleLowerCase('en-IN');
   if(priorBuyerName&&priorBuyerName!==normalizedName)return json({success:false,code:'EXISTING_ORDER_NAME_MISMATCH',error:'A previous payment attempt exists for this mobile under a different buyer name. Use Restore with the exact name on the earlier receipt, or contact support. Do not pay again.'},409,origin);
   if(priorOrder.payment_session_id){await db.prepare("UPDATE premium_guide_package_orders SET customer_name=COALESCE(NULLIF(customer_name,''),?),customer_email=COALESCE(customer_email,?),terms_accepted_at=COALESCE(terms_accepted_at,CURRENT_TIMESTAMP),terms_policy_version=COALESCE(terms_policy_version,?),refund_policy_accepted_at=COALESCE(refund_policy_accepted_at,CURRENT_TIMESTAMP),refund_policy_version=COALESCE(refund_policy_version,?),updated_at=CURRENT_TIMESTAMP WHERE order_id=? AND order_status<>'PAID'").bind(customerName,email||null,'premium-guide-terms-2026-12-28-v2','premium-guide-refund-2026-12-28-v1',String(priorOrder.order_id)).run();return json({success:true,orderId:String(priorOrder.order_id),paymentSessionId:String(priorOrder.payment_session_id),amount:Number(priorOrder.amount_paise)/100,currency:'INR',environment:environment.toLowerCase(),packageType,resumedExisting:true},200,origin);}
  }
  const orderId='PGP_'+crypto.randomUUID().replace(/-/g,'').toUpperCase();
  const amountPaise=price.amountPaise;
  const customerDetails:any={customer_id:'pg_'+phone,customer_phone:phone};if(email)customerDetails.customer_email=email;
  const cf=await cashfreeFetch(env,'/orders',{method:'POST',body:JSON.stringify({
   order_id:orderId,order_amount:amountPaise/100,order_currency:'INR',customer_details:customerDetails,
   order_note:('Premium Guide '+packageType+' - '+String(guide.title)).slice(0,250),
   order_meta:{return_url:origin+'/premium-guides?pg_package_order_id={order_id}'}
  })});
  if(String(cf.order_id||'')!==orderId||!cf.payment_session_id)throw new Error('Cashfree did not return the expected order and payment session.');
  await db.prepare(`INSERT INTO premium_guide_package_orders
   (order_id,cf_order_id,guide_id,package_type,amount_paise,currency,customer_name,customer_phone,customer_email,payment_session_id,order_status,terms_accepted_at,terms_policy_version,refund_policy_accepted_at,refund_policy_version)
   VALUES(?,?,?, ?,?,'INR',?,?,?,?,'PENDING',CURRENT_TIMESTAMP,?,CURRENT_TIMESTAMP,?)`)
   .bind(orderId,String(cf.cf_order_id||cf.order_id),guideId,packageType,amountPaise,customerName,phone,email||null,String(cf.payment_session_id),'premium-guide-terms-2026-12-28-v2','premium-guide-refund-2026-12-28-v1').run();
  return json({success:true,orderId,paymentSessionId:String(cf.payment_session_id),amount:amountPaise/100,currency:'INR',environment:environment.toLowerCase(),packageType},200,origin);
 }catch(error){return json({success:false,error:error instanceof Error?error.message:'Unable to create package order.'},500,origin);}
}
