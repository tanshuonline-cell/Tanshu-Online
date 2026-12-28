import { hmac, safeEqual } from '../../csp/_auth';
import { cashfreeEnvironment, type CashfreeEnv } from '../../csp/_cashfree';
interface Env extends CashfreeEnv { DB?:any; PG_RESTORE_OTP_SECRET?:string; }
const allowed=(o:string)=>/^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(o)||o==='https://tanshuonline.com'||o==='https://www.tanshuonline.com';
const out=(d:unknown,s=200,o='')=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store, private',...(o?{'Access-Control-Allow-Origin':o,'Vary':'Origin'}:{})}});
export async function onRequestOptions({request}:{request:Request}){const o=request.headers.get('Origin')||'';if(!allowed(o))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}){
 const origin=request.headers.get('Origin')||'';if(!allowed(origin))return out({success:false,error:'Origin not allowed.'},403,origin);
 if(!env.DB||!env.PG_RESTORE_OTP_SECRET)return out({success:false,error:'Secure mobile recovery is not configured.'},503,origin);
 try{
  const body=await request.json() as any;const name=String(body.customerName||'').trim().replace(/\s+/g,' ').slice(0,120);const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);const otp=String(body.otp||'').replace(/\D/g,'');
  if(name.length<2||phone.length!==10||!/^\d{6}$/.test(otp))return out({success:false,error:'Enter buyer name, registered mobile and 6-digit OTP.'},400,origin);
  const norm=name.toLocaleLowerCase('en-IN');
  const row=await env.DB.prepare('SELECT id,otp_hash,expires_at,attempts FROM premium_guide_restore_otps WHERE customer_phone=? AND customer_name_normalized=? AND consumed_at IS NULL ORDER BY created_at DESC LIMIT 1').bind(phone,norm).first();
  if(!row)return out({success:false,error:'No active OTP found. Request a new code.'},400,origin);
  if(Date.parse(String(row.expires_at))<=Date.now())return out({success:false,error:'OTP expired. Request a new code.'},400,origin);
  if(Number(row.attempts)>=5)return out({success:false,error:'Too many incorrect attempts. Request a new OTP.'},429,origin);
  const expected=await hmac(phone+':'+norm+':'+otp,env.PG_RESTORE_OTP_SECRET);
  if(!safeEqual(String(row.otp_hash),expected)){await env.DB.prepare('UPDATE premium_guide_restore_otps SET attempts=attempts+1 WHERE id=? AND consumed_at IS NULL AND attempts<5').bind(row.id).run();return out({success:false,error:'Incorrect OTP. Please check and try again.'},400,origin);}
  const used=await env.DB.prepare("UPDATE premium_guide_restore_otps SET consumed_at=CURRENT_TIMESTAMP WHERE id=? AND consumed_at IS NULL AND attempts<5 AND datetime(expires_at)>CURRENT_TIMESTAMP").bind(row.id).run();
  if(Number(used?.meta?.changes||0)!==1)return out({success:false,error:'OTP already used or expired. Request a new code.'},400,origin);
  const {results}=await env.DB.prepare(`SELECT o.order_id,o.cf_order_id,o.guide_id,g.slug AS guide_slug,g.title AS guide_title,o.package_type,o.amount_paise,o.currency,o.order_status,o.customer_name,o.customer_phone,o.customer_email,o.payment_session_id,o.created_at,o.updated_at,o.cf_payment_id
    FROM premium_guide_package_orders o JOIN premium_guides g ON g.id=o.guide_id
    WHERE o.customer_phone=? AND (lower(trim(coalesce(o.customer_name,'')))=? OR o.customer_name IS NULL OR trim(o.customer_name)='')
    ORDER BY o.created_at DESC LIMIT 30`).bind(phone,norm).all();
  const orders=(results||[]).map((o:any)=>({orderId:String(o.order_id),cashfreeOrderId:String(o.cf_order_id||o.order_id),guideId:String(o.guide_id),guideSlug:String(o.guide_slug),guideTitle:String(o.guide_title),packageType:String(o.package_type),amount:Number(o.amount_paise)/100,currency:String(o.currency||'INR'),status:String(o.order_status),customerName:String(o.customer_name||''),customerPhone:phone,customerEmail:String(o.customer_email||''),paymentSessionId:String(o.payment_session_id||''),createdAt:String(o.created_at||''),updatedAt:String(o.updated_at||''),paymentReference:String(o.cf_payment_id||''),legacyNameUnrecorded:!String(o.customer_name||'').trim()}));
  return out({success:true,orders,environment:(cashfreeEnvironment(env)||'sandbox').toLowerCase(),message:orders.length?'Matching purchase attempts found.':'No matching purchase attempts were found.'},200,origin);
 }catch{return out({success:false,error:'Unable to recover purchase history.'},500,origin);}
}
