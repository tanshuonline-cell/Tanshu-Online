import { hmac, safeEqual } from '../csp/_auth';
import { cashfreeEnvironment, type CashfreeEnv } from '../csp/_cashfree';
interface Env extends CashfreeEnv { DB?:any; PREMIUM_GUIDES_DB?:any; ADMIN_SECRET_TOKEN?:string; }
const allowed=(o:string)=>/^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(o)||o==='https://tanshuonline.com'||o==='https://www.tanshuonline.com';
const out=(d:unknown,s=200,o='')=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store, private',...(o?{'Access-Control-Allow-Origin':o,'Vary':'Origin'}:{})}});
export async function onRequestOptions({request}:{request:Request}){const o=request.headers.get('Origin')||'';if(!allowed(o))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}){
 const origin=request.headers.get('Origin')||'';if(!allowed(origin))return out({success:false,error:'Origin not allowed.'},403,origin);
 const db=env.DB;
 const legacyDb=env.PREMIUM_GUIDES_DB;
 const secret=String(env.ADMIN_SECRET_TOKEN||'');
 if(!db||!legacyDb||!secret||secret.includes('YOUR_'))return out({success:false,error:'Secure recovery is not configured.'},503,origin);
 try{await db.prepare('SELECT customer_name,terms_policy_version,refund_policy_version FROM premium_guide_package_orders LIMIT 1').first();}
 catch{return out({success:false,code:'MAIN_DB_MIGRATION_REQUIRED',error:'The additive main Tanshu Online Preview migration 0034 is required before recovery.'},503,origin);}
 try{
  const body=await request.json() as any;
  const name=String(body.customerName||'').trim().replace(/\s+/g,' ').slice(0,120);
  const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
  const code=String(body.recoveryCode||'').toUpperCase().replace(/[^A-F0-9]/g,'');
  if(name.length<2||phone.length!==10||! /^[A-F0-9]{16}$/.test(code))return out({success:false,error:'Enter buyer name, registered 10-digit mobile and 16-character Recovery Code.'},400,origin);
  const norm=name.toLocaleLowerCase('en-IN');
  const expected=(await hmac('pg-restore-v1:'+phone+':'+norm,secret)).slice(0,16).toUpperCase();
  if(!safeEqual(code,expected))return out({success:false,error:'Recovery Code, buyer name or mobile does not match. Check your payment receipt.'},403,origin);
  const fields='order_id,cf_order_id,guide_id,package_type,amount_paise,currency,order_status,customer_name,customer_phone,customer_email,payment_session_id,created_at,updated_at,cf_payment_id';
  const [mainRows,legacyRows]=await Promise.all([
   db.prepare(`SELECT ${fields} FROM premium_guide_package_orders WHERE customer_phone=? AND lower(trim(coalesce(customer_name,'')))=? ORDER BY created_at DESC LIMIT 30`).bind(phone,norm).all(),
   legacyDb.prepare(`SELECT ${fields} FROM premium_guide_package_orders WHERE customer_phone=? AND lower(trim(coalesce(customer_name,'')))=? ORDER BY created_at DESC LIMIT 30`).bind(phone,norm).all()
  ]);
  const merged=[...(mainRows.results||[]),...(legacyRows.results||[])].sort((a:any,b:any)=>String(b.created_at||'').localeCompare(String(a.created_at||''))).slice(0,30);
  const orders=await Promise.all(merged.map(async(o:any)=>{
   const guide=await legacyDb.prepare('SELECT slug,title FROM premium_guides WHERE id=? LIMIT 1').bind(String(o.guide_id)).first();
   return {orderId:String(o.order_id),cashfreeOrderId:String(o.cf_order_id||o.order_id),guideId:String(o.guide_id),guideSlug:String(guide?.slug||''),guideTitle:String(guide?.title||''),packageType:String(o.package_type),amount:Number(o.amount_paise)/100,currency:String(o.currency||'INR'),status:String(o.order_status),customerName:String(o.customer_name||''),customerPhone:phone,customerEmail:String(o.customer_email||''),paymentSessionId:String(o.payment_session_id||''),createdAt:String(o.created_at||''),updatedAt:String(o.updated_at||''),paymentReference:String(o.cf_payment_id||''),legacyNameUnrecorded:false};
  }));
  return out({success:true,orders,environment:(cashfreeEnvironment(env)||'sandbox').toLowerCase(),message:orders.length?'Matching purchase attempts found.':'No matching purchase attempts were found.'},200,origin);
 }catch{return out({success:false,error:'Unable to recover purchase history.'},500,origin);}
}
