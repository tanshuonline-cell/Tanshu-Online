interface Env { DB?: any; ADMIN_SECRET_TOKEN?: string; CF_PAGES_BRANCH?: string; }
async function sign(payload:string,secret:string){const e=new TextEncoder();const k=await crypto.subtle.importKey('raw',e.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const s=await crypto.subtle.sign('HMAC',k,e.encode(payload));return Array.from(new Uint8Array(s)).map(b=>b.toString(16).padStart(2,'0')).join('');}
async function auth(req:Request,env:Env){const secret=env.ADMIN_SECRET_TOKEN;if(!secret||secret.includes('YOUR_'))return false;const h=req.headers.get('Authorization')||'';const bearer=h.replace(/^Bearer\s+/i,'').trim();const m=(req.headers.get('Cookie')||'').match(/tanshu_admin_session=([^;]+)/);const token=bearer||(m?m[1]:'');if(!token.includes('.'))return false;try{const [b64,sig]=token.split('.');if(await sign(b64,secret)!==sig)return false;const p=JSON.parse(atob(b64));return !p.exp||p.exp>Date.now();}catch{return false;}}
// Public preview reads are intentionally separate from authenticated draft reads.
const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
async function ensure(db:any){await db.prepare('CREATE TABLE IF NOT EXISTS aadhaar_guides_intro_settings (id INTEGER PRIMARY KEY CHECK (id = 1), settings_json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)').run();}
export async function onRequestGet({request,env}:{request:Request;env:Env}){if(!env.DB)return new Response(JSON.stringify({success:false,error:'Video database is not connected.'}),{status:503,headers});try{await ensure(env.DB);const row=await env.DB.prepare('SELECT settings_json FROM aadhaar_guides_intro_settings WHERE id = 1').first();const stored=row?JSON.parse(row.settings_json):{};const url=new URL(request.url);const isAdmin=await auth(request,env)&&url.searchParams.get('public')!=='1';const host=url.hostname.toLowerCase();const isPagesPreview=host.endsWith('.tanshu-online.pages.dev')&&host!=='tanshu-online.pages.dev';const isPreview=isPagesPreview||(Boolean(env.CF_PAGES_BRANCH)&&env.CF_PAGES_BRANCH!=='main');const publicVideo=isPreview?(stored.draft?{...stored.draft,isActive:Boolean(stored.draft.isActive||stored.draft.videoUrl||stored.draft.youtubeUrl)}:(stored.published||null)):(stored.published||null);return new Response(JSON.stringify({success:true,video:isAdmin?(stored.draft||stored.published||null):publicVideo}),{headers});}catch(e){return new Response(JSON.stringify({success:false,error:e instanceof Error?e.message:'Could not load Aadhaar intro.'}),{status:500,headers});}}
export async function onRequestPost({request,env}:{request:Request;env:Env}) {
  if(!await auth(request,env)) return new Response(JSON.stringify({success:false,error:'Unauthorized admin access.'}),{status:401,headers});
  if(!env.DB) return new Response(JSON.stringify({success:false,error:'Video database is not connected.'}),{status:503,headers});
  try {
    const b:any=await request.json();
    await ensure(env.DB);
    const existing=await env.DB.prepare('SELECT settings_json FROM aadhaar_guides_intro_settings WHERE id = 1').first();
    const stored=existing?JSON.parse(existing.settings_json):{};
    const previous=stored.draft||stored.published||{};
    const title=String(b.title??previous.title??'').trim();
    const youtubeUrl=String(b.youtubeUrl??b.videoUrl??previous.videoUrl??previous.youtubeUrl??'').trim();
    let id='';
    let validVideoUrl=false;
    try {
      const u=new URL(youtubeUrl);
      const host=u.hostname.toLowerCase().replace(/^www\./,'');
      const parts=u.pathname.split('/').filter(Boolean);
      if(['youtube.com','youtube-nocookie.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host)){
        id=host==='youtu.be'?(parts[0]||''):(u.searchParams.get('v')||((['embed','shorts','live'].includes(parts[0]||''))?(parts[1]||''):''));
        validVideoUrl=/^[A-Za-z0-9_-]{11}$/.test(id);
      } else if(host==='drive.google.com'){
        const driveId=u.pathname.match(/^\\/file\\/d\\/([A-Za-z0-9_-]{10,200})(?:\\/|$)/)?.[1]||(['/open','/uc'].includes(u.pathname)?u.searchParams.get('id')||'':'');
        validVideoUrl=/^[A-Za-z0-9_-]{10,200}$/.test(driveId);
      } else if(host==='iframe.videodelivery.net'){
        const streamId=parts[0]||'';
        validVideoUrl=/^[a-f0-9]{32}$/i.test(streamId)&&u.pathname==='/'+streamId;
      }
    } catch { validVideoUrl=false; }
    const isActive=Boolean(b.isActive);
    const thumbnailUrl=String(b.thumbnailUrl??previous.thumbnailUrl??'');
    const backgroundImageUrl=String(b.backgroundImageUrl??previous.backgroundImageUrl??'');
    if(isActive&&!title) return new Response(JSON.stringify({success:false,error:'Go Live करने के लिए Video Title आवश्यक है।'}),{status:400,headers});
    if(youtubeUrl&&!validVideoUrl) return new Response(JSON.stringify({success:false,error:'Video URL सही नहीं है। YouTube, Google Drive file link या Cloudflare Stream embed URL डालें।'}),{status:400,headers});
    if(!isActive&&!title&&!id&&!thumbnailUrl&&!backgroundImageUrl) return new Response(JSON.stringify({success:false,error:'पहले Thumbnail या Background फोटो अपलोड करें।'}),{status:400,headers});
    const video={
      ...previous,
      title,
      hindiTitle:String(b.hindiTitle??previous.hindiTitle??''),
      youtubeUrl,
      thumbnailUrl:thumbnailUrl||(id?'https://img.youtube.com/vi/'+id+'/hqdefault.jpg':''),
      backgroundImageUrl,
      thumbnailAspectRatio:b.thumbnailAspectRatio==='16:9'?'16:9':b.thumbnailAspectRatio==='9:16'?'9:16':(previous.thumbnailAspectRatio||'16:9'),
      duration:String(b.duration??previous.duration??''),
      description:String(b.description??previous.description??''),
      aboutHi:String(b.aboutHi??previous.aboutHi??''),
      aboutEn:String(b.aboutEn??previous.aboutEn??''),
      tags:Array.isArray(b.tags)?b.tags.map((x:any)=>String(x).trim()).filter(Boolean):(Array.isArray(previous.tags)?previous.tags:[]),
      isActive
    };
    if(video.isActive){stored.published=video;stored.draft=video;} else {stored.draft=video;}
    await env.DB.prepare('INSERT INTO aadhaar_guides_intro_settings (id,settings_json,updated_at) VALUES (1,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET settings_json=excluded.settings_json,updated_at=CURRENT_TIMESTAMP').bind(JSON.stringify(stored)).run();
    return new Response(JSON.stringify({success:true,video}),{headers});
  } catch(e) {
    return new Response(JSON.stringify({success:false,error:e instanceof Error?e.message:'Could not save Aadhaar intro.'}),{status:500,headers});
  }
}
