import { hmac, safeEqual } from '../csp/_auth';
import * as aadhaarDobServerContent from './_guide-content/aadhaar-dob';
import * as aadhaarNameServerContent from './_guide-content/aadhaar-name';
interface Env { DB?:any; PREMIUM_GUIDES_DB?:any; ADMIN_SECRET_TOKEN?:string; }
function allowedOrigin(origin:string){return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)||origin==='https://tanshuonline.com'||origin==='https://www.tanshuonline.com';}
function reply(data:unknown,status:number,origin:string){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store, private',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})}});}
export async function onRequestOptions({request}:{request:Request}){const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
 const origin=request.headers.get('Origin')||'';
 if(!allowedOrigin(origin))return reply({success:false,error:'Origin not allowed.'},403,origin);
 const db=env.DB;
 const legacyDb=env.PREMIUM_GUIDES_DB;
 if(!db||!legacyDb)return reply({success:false,error:'Main payment database or Premium Guides content store is unavailable.'},503,origin);
 let requestBody:any={};
 try{requestBody=await request.json();}catch{return reply({success:false,error:'A guide identifier is required.'},400,origin);}
 const requestedGuideLookup=String(requestBody?.guideId||'').trim().toLowerCase();
 if(!requestedGuideLookup)return reply({success:false,error:'A guide identifier is required.'},400,origin);
 const secret=String(env.ADMIN_SECRET_TOKEN||'');
 if(!secret||secret.includes('YOUR_'))return reply({success:false,error:'Secure access verification is not configured.'},503,origin);
 try{
  const auth=request.headers.get('Authorization')||'';
  const token=auth.replace(/^Bearer\s+/i,'').trim();
  const parts=token.split('.');
  if(parts.length!==2||!parts[0]||!parts[1]||!safeEqual(await hmac(parts[0],secret),parts[1]))return reply({success:false,error:'Valid package purchase access is required.'},401,origin);
  let claim:any;try{claim=JSON.parse(atob(parts[0]));}catch{return reply({success:false,error:'Invalid access token.'},401,origin);}
  if(!claim.orderId||!claim.guideId||!/^\d{10}$/.test(String(claim.phone||''))||!Array.isArray(claim.entitlements)||!claim.exp||claim.exp<Date.now())return reply({success:false,error:'Purchase access token has expired or is invalid.'},401,origin);
  let orderDb:any=db;
  let order=await db.prepare("SELECT order_id,guide_id,customer_phone,order_status FROM premium_guide_package_orders WHERE order_id=? LIMIT 1").bind(String(claim.orderId)).first();
  if(!order){orderDb=legacyDb;order=await legacyDb.prepare("SELECT order_id,guide_id,customer_phone,order_status FROM premium_guide_package_orders WHERE order_id=? LIMIT 1").bind(String(claim.orderId)).first();}
  if(!order||String(order.guide_id)!==String(claim.guideId)||String(order.customer_phone)!==String(claim.phone)||String(order.order_status)!=='PAID')return reply({success:false,error:'This package order does not have active access.'},403,origin);
  // A paid token is scoped to one guide. Never let it unlock a different guide.
  const requestedGuide=await legacyDb.prepare('SELECT id,slug FROM premium_guides WHERE id=? OR slug=? LIMIT 1').bind(requestedGuideLookup,requestedGuideLookup).first();
  if(!requestedGuide||String(requestedGuide.id)!==String(order.guide_id))return reply({success:false,error:'This purchase does not include access to the requested guide.'},403,origin);
  const {results}=await orderDb.prepare("SELECT entitlement FROM premium_guide_entitlements WHERE source_order_id=? AND guide_id=? AND customer_phone=? AND is_revoked=0").bind(String(claim.orderId),String(claim.guideId),String(claim.phone)).all();
  const active=new Set((results||[]).map((r:any)=>String(r.entitlement)));
  const granted=(claim.entitlements as unknown[]).map(String).filter((e:string)=>['written','audio','video'].includes(e)&&active.has(e));
  if(!granted.length)return reply({success:false,error:'No active entitlements were found for this purchase.'},403,origin);
  const guide=await legacyDb.prepare(`SELECT id,slug,title,description,is_published,blog_enabled,blog_access_mode,blog_content_json,
    audio_enabled,audio_source_type,audio_source_url,video_enabled,video_access_mode,video_title,video_description,video_thumbnail_url
    FROM premium_guides WHERE id=? LIMIT 1`).bind(String(claim.guideId)).first();
  if(!guide||Number(guide.is_published)!==1)return reply({success:false,error:'This guide is not currently published.'},404,origin);
  const response:any={success:true,guide:{id:guide.id,slug:guide.slug,title:guide.title,description:guide.description},entitlements:granted};
  if(granted.includes('written')){
   if(Number(guide.blog_enabled)!==1||guide.blog_access_mode!=='paid')return reply({success:false,error:'Written guide access is currently unavailable.'},409,origin);
   let configuredContent:any={};
   try{configuredContent=JSON.parse(guide.blog_content_json||'{}');}catch{return reply({success:false,error:'Written guide content is temporarily unavailable.'},503,origin);}
   // Detailed guide datasets are imported only by this authenticated server route.
   // They are never included in the public catalogue or the browser application bundle.
   const guideSlug=String(guide.slug||'').trim().toLowerCase();
   const serverContent=guideSlug==='aadhaar-dob'?aadhaarDobServerContent:(guideSlug==='aadhaar-name'||guideSlug==='aadhaar-name-surname-correction')?aadhaarNameServerContent:null;
   if(!serverContent&&!Object.keys(configuredContent||{}).length)return reply({success:false,error:'Written guide content is not configured yet.'},503,origin);
   response.guide.content={...configuredContent, ...(serverContent?{serverContent}: {})};
  }
  if(granted.includes('audio')){
   if(Number(guide.audio_enabled)!==1||!guide.audio_source_url)return reply({success:false,error:'Included audio is not currently configured.'},409,origin);
   response.guide.audio={sourceType:guide.audio_source_type,sourceUrl:guide.audio_source_url};
  }
  if(granted.includes('video')){
   if(Number(guide.video_enabled)!==1||guide.video_access_mode!=='paid')return reply({success:false,error:'Video access is currently unavailable.'},409,origin);
   const lessonsResult=await legacyDb.prepare('SELECT id,lesson_number,title,description,source_type,source_url,thumbnail_url FROM premium_guide_video_lessons WHERE guide_id=? AND is_published=1 ORDER BY lesson_number ASC').bind(String(guide.id)).all();
   const lessons=(lessonsResult.results||[]).map((l:any)=>({id:String(l.id),lessonNumber:Number(l.lesson_number),title:String(l.title),description:String(l.description||''),sourceType:String(l.source_type),sourceUrl:String(l.source_url),thumbnailUrl:l.thumbnail_url||null}));
   if(!lessons.length)return reply({success:false,error:'Published video lessons are not available yet.'},409,origin);
   response.guide.video={title:guide.video_title||guide.title,description:guide.video_description,thumbnailUrl:guide.video_thumbnail_url,lessons};
  }
  return reply(response,200,origin);
 }catch(error){return reply({success:false,error:error instanceof Error?error.message:'Unable to load purchased package content.'},500,origin);}
}
