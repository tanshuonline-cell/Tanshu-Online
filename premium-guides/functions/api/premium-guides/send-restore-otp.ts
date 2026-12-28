import { hmac } from '../csp/_auth';
interface Env { DB?:any; PG_RESTORE_OTP_SECRET?:string; PG_RESTORE_SMS_URL?:string; PG_RESTORE_SMS_SECRET?:string; }
const allowed=(o:string)=>/^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(o)||o==='https://tanshuonline.com'||o==='https://www.tanshuonline.com';
const out=(d:unknown,s=200,o='')=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store',...(o?{'Access-Control-Allow-Origin':o,'Vary':'Origin'}:{})}});
export async function onRequestOptions({request}:{request:Request}){const o=request.headers.get('Origin')||'';if(!allowed(o))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}){
 const origin=request.headers.get('Origin')||'';if(!allowed(origin))return out({success:false,error:'Origin not allowed.'},403,origin);
 if(!env.DB||!env.PG_RESTORE_OTP_SECRET||!env.PG_RESTORE_SMS_URL||!env.PG_RESTORE_SMS_SECRET)return out({success:false,code:'RESTORE_SMS_NOT_CONFIGURED',error:'Secure mobile recovery is not activated yet. SMS gateway setup is required; no purchase data has been exposed.'},503,origin);
 try{
  const body=await request.json() as any;const name=String(body.customerName||'').trim().replace(/\s+/g,' ').slice(0,120);const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
  if(name.length<2||phone.length!==10)return out({success:false,error:'Enter the buyer name and registered 10-digit mobile number.'},400,origin);
  const matching=await env.DB.prepare("SELECT order_id FROM premium_guide_package_orders WHERE customer_phone=? AND (lower(trim(coalesce(customer_name,'')))=? OR customer_name IS NULL OR trim(customer_name)='') LIMIT 1").bind(phone,name.toLocaleLowerCase('en-IN')).first();
  if(!matching)return out({success:false,error:'No purchase attempt matches this name and mobile. Check the details or contact support.'},404,origin);
  const ip=request.headers.get('cf-connecting-ip')||'unknown';const ipHash=await hmac('ip:'+ip,env.PG_RESTORE_OTP_SECRET);
  const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM premium_guide_restore_otps WHERE customer_phone=? AND created_at>=datetime('now','-15 minutes')").bind(phone).first();
  const network=await env.DB.prepare("SELECT COUNT(*) AS n FROM premium_guide_restore_otps WHERE client_ip_hash=? AND created_at>=datetime('now','-15 minutes')").bind(ipHash).first();
  if(Number(recent?.n||0)>=3||Number(network?.n||0)>=10)return out({success:false,error:'OTP request limit reached. Please try again after 15 minutes.'},429,origin);
  const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);const otp=String(100000+(bytes[0]%900000));const id=crypto.randomUUID();const norm=name.toLocaleLowerCase('en-IN');
  const hash=await hmac(phone+':'+norm+':'+otp,env.PG_RESTORE_OTP_SECRET);
  const expires=new Date(Date.now()+5*60*1000).toISOString();
  await env.DB.prepare('INSERT INTO premium_guide_restore_otps (id,customer_name_normalized,customer_phone,otp_hash,client_ip_hash,expires_at) VALUES(?,?,?,?,?,?)').bind(id,norm,phone,hash,ipHash,expires).run();
  const sms=await fetch(env.PG_RESTORE_SMS_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.PG_RESTORE_SMS_SECRET,to:phone,message:'Your TANSHU ONLINE Premium Guides restore OTP is '+otp+'. Valid for 5 minutes. Do not share it.',purpose:'premium-guide-restore'})});
  const delivered=await sms.json().catch(()=>({})) as any;
  if(!sms.ok||delivered?.success!==true){await env.DB.prepare('UPDATE premium_guide_restore_otps SET consumed_at=CURRENT_TIMESTAMP WHERE id=?').bind(id).run();return out({success:false,error:'SMS provider could not deliver the OTP. Please try later.'},502,origin);}
  return out({success:true,message:'OTP sent to the registered mobile number.',expiresInSeconds:300},200,origin);
 }catch{return out({success:false,error:'Unable to send restore OTP right now.'},500,origin);}
}
