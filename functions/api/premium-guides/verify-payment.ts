import { cashfreeConfigured, cashfreeEnvironment, cashfreeFetch, type CashfreeEnv } from '../csp/_cashfree';
import { hmac, safeEqual } from '../csp/_auth';
interface Env extends CashfreeEnv { DB?: any; }
function cors(origin:string){return {'Content-Type':'application/json','Cache-Control':'no-store',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})};}
function allowedOrigin(origin:string){return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)||origin==='https://tanshuonline.com'||origin==='https://www.tanshuonline.com';}
function reply(data:unknown,status:number,origin:string){return new Response(JSON.stringify(data),{status,headers:cors(origin)});}
export async function onRequestOptions({request}:{request:Request}){const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{...cors(origin),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
 const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return reply({success:false,error:'Origin not allowed.'},403,origin);
 if(!env.DB)return reply({success:false,error:'Premium Guides database is unavailable.'},503,origin);
 const signingSecret=String(env.ADMIN_SECRET_TOKEN||'');if(!signingSecret||signingSecret.includes('YOUR_'))return reply({success:false,error:'Secure access-token signing is not configured.'},503,origin);
 if(!cashfreeConfigured(env)||!cashfreeEnvironment(env))return reply({success:false,error:'Cashfree credentials or branch-matched environment are not configured. Verification is disabled.'},503,origin);
 try{
  const body=await request.json() as any;const orderId=String(body.orderId||'').trim();const phone=String(body.customerPhone||'').replace(/\D/g,'').slice(-10);
  if(!/^PG_[A-F0-9]{32}$/.test(orderId)||phone.length!==10)return reply({success:false,error:'A valid order reference and registered 10-digit mobile number are required.'},400,origin);
  const local=await env.DB.prepare('SELECT order_id,cf_order_id,guide_id,content_type,amount_paise,customer_phone,customer_email,order_status FROM premium_guide_orders WHERE order_id=? LIMIT 1').bind(orderId).first();
  if(!local)return reply({success:false,error:'Order not found.'},404,origin);
  if(String(local.customer_phone)!==phone)return reply({success:false,error:'The mobile number does not match this payment order.'},403,origin);
  if(String(local.content_type)==='video')return reply({success:false,error:'Video courses are coming soon. Video payment verification is paused.'},409,origin);
  const [cfOrder,attempts]=await Promise.all([cashfreeFetch(env,'/orders/'+encodeURIComponent(orderId)),cashfreeFetch(env,'/orders/'+encodeURIComponent(orderId)+'/payments')]);
  if(String(cfOrder.order_id||'')!==orderId||String(cfOrder.order_currency||'').toUpperCase()!=='INR'||Math.round(Number(cfOrder.order_amount)*100)!==Number(local.amount_paise))return reply({success:false,error:'Cashfree order amount or currency does not match the saved order.'},409,origin);
  const cfPhone=String(cfOrder.customer_details?.customer_phone||'').replace(/\D/g,'').slice(-10);
  if(cfPhone&&cfPhone!==String(local.customer_phone))return reply({success:false,error:'Cashfree customer details do not match the saved order.'},409,origin);
  const successful=(Array.isArray(attempts)?attempts:[]).find((p:any)=>String(p.order_id||orderId)===orderId&&String(p.payment_status||'').toUpperCase()==='SUCCESS'&&Math.round(Number(p.payment_amount)*100)===Number(local.amount_paise)&&String(p.payment_currency||'INR').toUpperCase()==='INR');
  if(String(cfOrder.order_status||'').toUpperCase()!=='PAID'||!successful){
   const status=String(cfOrder.order_status||'PENDING').toUpperCase();
   if(['EXPIRED','TERMINATED'].includes(status))await env.DB.prepare("UPDATE premium_guide_orders SET order_status='EXPIRED',updated_at=CURRENT_TIMESTAMP WHERE order_id=? AND order_status='PENDING'").bind(orderId).run();
   return reply({success:true,isPaid:false,status,message:'Payment has not been confirmed by Cashfree. Content remains locked.'},200,origin);
  }
  const cfPaymentId=String(successful.cf_payment_id||'');if(!cfPaymentId)return reply({success:false,error:'Cashfree did not provide a successful payment reference.'},409,origin);
  const priorAccess=await env.DB.prepare('SELECT is_revoked,expires_at FROM premium_guide_access WHERE order_id=? LIMIT 1').bind(orderId).first();
  if(priorAccess&&(Number(priorAccess.is_revoked)===1||(priorAccess.expires_at&&Date.parse(String(priorAccess.expires_at))<Date.now())))return reply({success:false,error:'This purchase access has been revoked or expired. Please contact support.'},403,origin);
  await env.DB.batch([
   env.DB.prepare("UPDATE premium_guide_orders SET order_status='PAID',cf_payment_id=?,payment_method=?,raw_verification_json=?,updated_at=CURRENT_TIMESTAMP WHERE order_id=?").bind(cfPaymentId,String(successful.payment_group||successful.payment_method||'Cashfree'),JSON.stringify({order_status:cfOrder.order_status,cf_payment_id:cfPaymentId,payment_status:successful.payment_status,payment_amount:successful.payment_amount,payment_currency:successful.payment_currency}),orderId),
   env.DB.prepare(`INSERT INTO premium_guide_access (id,customer_phone,customer_email,guide_id,content_type,order_id,is_revoked)
    VALUES(?,?,?,?,?,?,0) ON CONFLICT(order_id) DO NOTHING`).bind(crypto.randomUUID(),local.customer_phone,local.customer_email||null,local.guide_id,local.content_type,orderId)
  ]);
  const payload=btoa(JSON.stringify({orderId,guideId:String(local.guide_id),contentType:String(local.content_type),phone:String(local.customer_phone),exp:Date.now()+30*24*60*60*1000}));
  const accessToken=payload+'.'+await hmac(payload,signingSecret);
  return reply({success:true,isPaid:true,orderId,accessToken,contentType:local.content_type,guideId:local.guide_id,message:'Cashfree payment verified. Access granted.'},200,origin);
 }catch(error){return reply({success:false,error:error instanceof Error?error.message:'Unable to verify Cashfree payment.'},500,origin);}
}
