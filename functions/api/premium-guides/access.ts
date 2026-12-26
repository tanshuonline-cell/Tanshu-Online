import { hmac, safeEqual } from '../csp/_auth';
interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; }
function allowedOrigin(origin:string){return /^https:\/\/([a-z0-9-]+\.)?(tanshu-premium-guides|tanshu-online)\.pages\.dev$/i.test(origin)||origin==='https://tanshuonline.com'||origin==='https://www.tanshuonline.com';}
function response(data:unknown,status:number,origin:string){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store, private',...(origin?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})}});}
export async function onRequestOptions({request}:{request:Request}){const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});}
export async function onRequestPost({request,env}:{request:Request;env:Env}):Promise<Response>{
 const origin=request.headers.get('Origin')||'';if(!allowedOrigin(origin))return response({success:false,error:'Origin not allowed.'},403,origin);
 if(!env.DB)return response({success:false,error:'Premium Guides database is unavailable.'},503,origin);
 const secret=String(env.ADMIN_SECRET_TOKEN||'');if(!secret||secret.includes('YOUR_'))return response({success:false,error:'Secure access verification is not configured.'},503,origin);
 try{
  const auth=request.headers.get('Authorization')||'';const token=auth.replace(/^Bearer\s+/i,'').trim();const parts=token.split('.');
  if(parts.length!==2||!parts[0]||!parts[1]||!safeEqual(await hmac(parts[0],secret),parts[1]))return response({success:false,error:'Valid purchase access is required.'},401,origin);
  let claim:any;try{claim=JSON.parse(atob(parts[0]));}catch{return response({success:false,error:'Invalid access token.'},401,origin);}
  if(!claim.orderId||!claim.guideId||!['blog','video'].includes(claim.contentType)||!claim.phone||!claim.exp||claim.exp<Date.now())return response({success:false,error:'Purchase access token has expired or is invalid.'},401,origin);
  if(claim.contentType==='video')return response({success:false,error:'Video courses are coming soon. Playback is not available yet.'},409,origin);
  const row=await env.DB.prepare(`SELECT g.id,g.slug,g.title,g.description,g.is_published,g.blog_enabled,g.blog_access_mode,g.blog_content_json,
    g.video_enabled,g.video_access_mode,g.video_title,g.video_description,g.video_source_type,g.video_source_url,g.video_thumbnail_url,
    a.customer_phone,a.is_revoked,a.expires_at,o.order_status
    FROM premium_guide_access a JOIN premium_guides g ON g.id=a.guide_id
    JOIN premium_guide_orders o ON o.order_id=a.order_id
    WHERE a.order_id=? AND a.guide_id=? AND a.content_type=? LIMIT 1`).bind(String(claim.orderId),String(claim.guideId),String(claim.contentType)).first();
  if(!row||Number(row.is_revoked)!==0||String(row.customer_phone)!==String(claim.phone)||String(row.order_status)!=='PAID'||(row.expires_at&&Date.parse(String(row.expires_at))<Date.now()))return response({success:false,error:'This purchase does not have active access.'},403,origin);
  if(Number(row.is_published)!==1)return response({success:false,error:'This guide is not currently published.'},404,origin);
  if(claim.contentType==='blog'){
   if(Number(row.blog_enabled)!==1||row.blog_access_mode!=='paid')return response({success:false,error:'Paid blog access is no longer enabled.'},409,origin);
   let content:any={};try{content=JSON.parse(row.blog_content_json||'{}');}catch{return response({success:false,error:'Guide content is temporarily unavailable.'},503,origin);}
   return response({success:true,contentType:'blog',guide:{id:row.id,slug:row.slug,title:row.title,description:row.description,content}},200,origin);
  }
  if(Number(row.video_enabled)!==1||row.video_access_mode!=='paid')return response({success:false,error:'Paid video access is no longer enabled or configured.'},409,origin);
  const lessonResult=await env.DB.prepare('SELECT id, lesson_number, title, description, source_type, source_url, thumbnail_url, is_published FROM premium_guide_video_lessons WHERE guide_id=? ORDER BY lesson_number ASC').bind(row.id).all();
  const allLessons=lessonResult.results||[];
  const lessons=allLessons.filter((lesson:any)=>Number(lesson.is_published)===1).map((lesson:any)=>({
   id:String(lesson.id),lessonNumber:Number(lesson.lesson_number),title:String(lesson.title),
   description:String(lesson.description||''),sourceType:String(lesson.source_type),
   sourceUrl:String(lesson.source_url),thumbnailUrl:lesson.thumbnail_url||null
  }));
  // Backward compatibility for guides that still have their original single-video fields.
  if(!allLessons.length&&row.video_source_url)lessons.push({
   id:'legacy-'+String(row.id),lessonNumber:1,title:String(row.video_title||'Lesson 1'),
   description:String(row.video_description||''),sourceType:String(row.video_source_type||'google-drive'),
   sourceUrl:String(row.video_source_url),thumbnailUrl:row.video_thumbnail_url||null
  });
  if(!lessons.length)return response({success:false,error:'No published lessons are configured for this paid course yet.'},409,origin);
  return response({success:true,contentType:'video',guide:{id:row.id,slug:row.slug,title:row.video_title||row.title,description:row.video_description,thumbnailUrl:row.video_thumbnail_url,lessons,sharingNotice:'Google Drive and YouTube Unlisted links can be shared by viewers; this is access gating, not DRM.'}},200,origin);
 }catch(error){return response({success:false,error:error instanceof Error?error.message:'Unable to load purchased content.'},500,origin);}
}
