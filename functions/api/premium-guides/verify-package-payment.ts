import { cashfreeConfigured, cashfreeEnvironment, cashfreeFetch, type CashfreeEnv } from '../csp/_cashfree';
import { hmac } from '../csp/_auth';
import { PREMIUM_GUIDE_PRICING, type PremiumGuidePackageType } from './_pricing';
interface Env extends CashfreeEnv { DB?:any; PREMIUM_GUIDES_DB?:any; ADMIN_SECRET_TOKEN?:string; }
function allowedOrigin(origin:string){return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)||origin==='https://tanshuonline.com'||origin==='https://www.tanshuonline.com';}
function reply(data:unknown,status:number,origin:string){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})}});}
export async function onRequestOptions({request}:{request:Request}){const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
 const origin=request.headers.get('Origin')||'';
 if(!allowedOrigin(origin))return reply({success:false,error:'Origin not allowed.'},403,origin);
 const db=env.DB;
 const legacyDb=env.PREMIUM_GUIDES_DB;
 if(!db||!legacyDb)return reply({success:false,error:'Main payment database or legacy Premium Guides store is unavailable.'},503,origin);
 try{await db.prepare('SELECT customer_name,terms_policy_version,refund_policy_version FROM premium_guide_package_orders LIMIT 1').first();}
 catch{return reply({success:false,code:'MAIN_DB_MIGRATION_REQUIRED',error:'The additive main Tanshu Online Preview migration 0034 is required before payment verification.'},503,origin);}
 const secret=String(env.ADMIN_SECRET_TOKEN||'');
 if(!secret||secret.includes('YOUR_'))return reply({success:false,error:'Secure access-token signing is not configured.'},503,origin);
 if(!cashfreeConfigured(env)||!cashfreeEnvironment(env))return reply({success:false,error:'Cashfree credentials or branch-matched environment are not configured. Verification is disabled.'},503,origin);
 try{
  const body=await request.json() as any;
  const orderId=String(body.orderId||'').trim();
  const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
  const customerName=String(body.customerName||'').trim().replace(/\s+/g,' ').slice(0,120);
  if(!/^PGP_[A-F0-9]{32}$/.test(orderId)||phone.length!==10)return reply({success:false,error:'A valid package order reference and registered 10-digit mobile number are required.'},400,origin);
  let orderDb:any=db;
  let local=await db.prepare('SELECT order_id,cf_order_id,guide_id,package_type,amount_paise,customer_name,customer_phone,customer_email,order_status,created_at,updated_at,cf_payment_id,terms_accepted_at,refund_policy_accepted_at,terms_policy_version,refund_policy_version FROM premium_guide_package_orders WHERE order_id=? LIMIT 1').bind(orderId).first();
  if(!local){orderDb=legacyDb;local=await legacyDb.prepare('SELECT order_id,cf_order_id,guide_id,package_type,amount_paise,customer_name,customer_phone,customer_email,order_status,created_at,updated_at,cf_payment_id,terms_accepted_at,refund_policy_accepted_at,terms_policy_version,refund_policy_version FROM premium_guide_package_orders WHERE order_id=? LIMIT 1').bind(orderId).first();}
  if(!local)return reply({success:false,error:'Package order not found.'},404,origin);
  if(String(local.customer_phone)!==phone)return reply({success:false,error:'The mobile number does not match this payment order.'},403,origin);
  if(customerName&&local.customer_name&&String(local.customer_name).trim().toLocaleLowerCase('en-IN')!==customerName.toLocaleLowerCase('en-IN'))return reply({success:false,error:'The buyer name does not match this payment order.'},403,origin);
  const packageType=String(local.package_type) as PremiumGuidePackageType;
  if(packageType!=='written_audio'||Number(local.amount_paise)!==PREMIUM_GUIDE_PRICING.written_audio.amountPaise)return reply({success:false,error:'Only the approved ₹49 Written Guide package can be verified in this release.'},409,origin);
  const [cfOrder,attempts]=await Promise.all([cashfreeFetch(env,'/orders/'+encodeURIComponent(orderId)),cashfreeFetch(env,'/orders/'+encodeURIComponent(orderId)+'/payments')]);
  if(String(cfOrder.order_id||'')!==orderId||String(cfOrder.order_currency||'').toUpperCase()!=='INR'||Math.round(Number(cfOrder.order_amount)*100)!==Number(local.amount_paise))return reply({success:false,error:'Cashfree order amount or currency does not match the saved order.'},409,origin);
  const cfPhone=String(cfOrder.customer_details?.customer_phone||'').replace(/\D/g,'').slice(-10);
  if(cfPhone&&cfPhone!==phone)return reply({success:false,error:'Cashfree customer details do not match the saved order.'},409,origin);
  const successful=(Array.isArray(attempts)?attempts:[]).find((p:any)=>String(p.order_id||orderId)===orderId&&String(p.payment_status||'').toUpperCase()==='SUCCESS'&&Math.round(Number(p.payment_amount)*100)===Number(local.amount_paise)&&String(p.payment_currency||'INR').toUpperCase()==='INR');
  if(String(cfOrder.order_status||'').toUpperCase()!=='PAID'||!successful){
   const status=String(cfOrder.order_status||'PENDING').toUpperCase();
   if(['EXPIRED','TERMINATED'].includes(status))await orderDb.prepare("UPDATE premium_guide_package_orders SET order_status='EXPIRED',updated_at=CURRENT_TIMESTAMP WHERE order_id=? AND order_status='PENDING'").bind(orderId).run();
   return reply({success:true,isPaid:false,status,message:'Payment has not been confirmed by Cashfree. Content remains locked.'},200,origin);
  }
  const cfPaymentId=String(successful.cf_payment_id||'');
  if(!cfPaymentId)return reply({success:false,error:'Cashfree did not provide a successful payment reference.'},409,origin);
  const packageEntitlements=PREMIUM_GUIDE_PRICING[packageType].entitlements;
  const prior=await orderDb.prepare('SELECT is_revoked FROM premium_guide_entitlements WHERE source_order_id=? LIMIT 1').bind(orderId).first();
  if(prior&&Number(prior.is_revoked)===1)return reply({success:false,error:'This purchase entitlement has been revoked. Please contact support.'},403,origin);
  const statements:any[]=[
   orderDb.prepare("UPDATE premium_guide_package_orders SET order_status='PAID',cf_payment_id=?,payment_method=?,raw_verification_json=?,updated_at=CURRENT_TIMESTAMP WHERE order_id=?")
    .bind(cfPaymentId,String(successful.payment_group||successful.payment_method||'Cashfree'),JSON.stringify({order_status:cfOrder.order_status,cf_payment_id:cfPaymentId,payment_status:successful.payment_status,payment_amount:successful.payment_amount,payment_currency:successful.payment_currency}),orderId)
  ];
  for(const entitlement of packageEntitlements){
   statements.push(orderDb.prepare(`INSERT INTO premium_guide_entitlements
    (id,customer_phone,customer_email,guide_id,entitlement,source_order_id,is_revoked)
    VALUES(?,?,?,?,?,?,0) ON CONFLICT(source_order_id,entitlement) DO NOTHING`)
    .bind(crypto.randomUUID(),phone,local.customer_email||null,local.guide_id,entitlement,orderId));
  }
  await orderDb.batch(statements);
  const guideRow=await legacyDb.prepare('SELECT slug FROM premium_guides WHERE id=? LIMIT 1').bind(String(local.guide_id)).first();
  const guideSlug=String(guideRow?.slug||'');
  const payload=btoa(JSON.stringify({orderId,guideId:String(local.guide_id),phone,entitlements:packageEntitlements,exp:Date.now()+30*24*60*60*1000}));
  const accessToken=payload+'.'+await hmac(payload,secret);
  const guide=await legacyDb.prepare('SELECT title FROM premium_guides WHERE id=? LIMIT 1').bind(String(local.guide_id)).first();
  const verifiedBuyerName=String(local.customer_name||customerName||'').trim().replace(/\s+/g,' ');
  const recoveryCode=verifiedBuyerName.length>=2?(await hmac('pg-restore-v1:'+phone+':'+verifiedBuyerName.toLocaleLowerCase('en-IN'),secret)).slice(0,16).toUpperCase().match(/.{4}/g)?.join('-')||'':'';
  const receipt={recoveryCode,orderId,cfOrderId:String(local.cf_order_id||orderId),cfPaymentId,customerName:verifiedBuyerName,customerPhone:phone,customerEmail:String(local.customer_email||''),guideId:String(local.guide_id),guideSlug,guideTitle:String(guide?.title||guideSlug),packageType,amount:Number(local.amount_paise)/100,currency:'INR',paymentMethod:String(successful.payment_group||successful.payment_method||'Cashfree'),paidAt:String(successful.payment_completion_time||successful.payment_time||new Date().toISOString()),termsPolicyVersion:String(local.terms_policy_version||''),refundPolicyVersion:String(local.refund_policy_version||''),termsAcceptedAt:String(local.terms_accepted_at||''),refundPolicyAcceptedAt:String(local.refund_policy_accepted_at||'')};
  return reply({success:true,isPaid:true,orderId,recoveryCode,accessToken,packageType,guideId:local.guide_id,guideSlug,entitlements:packageEntitlements,receipt,message:'Cashfree payment verified. Package access granted.'},200,origin);
 }catch(error){return reply({success:false,error:error instanceof Error?error.message:'Unable to verify package payment.'},500,origin);}
}
