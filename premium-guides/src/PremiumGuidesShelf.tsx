import { useEffect, useState } from 'react';
import { BookOpen, Video, Headphones, LockKeyhole, X } from 'lucide-react';

type Item = { id:string; slug:string; title:string; description:string; homepage_featured:boolean;
 blog:{access:'free'|'paid';price:number;content:any}|null;
 audio:{source_type:string;source_url:string}|null;
 video:{status?:'coming-soon'|'available';access:'free'|'paid';price:number;title:string;description:string;thumbnail_url:string|null;lesson_count?:number;source_type?:string;source_url?:string}|null };
const buildEnv = (import.meta as any).env || {};
const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
const isMainTanshuSite = currentHost === 'tanshu-online.pages.dev' || currentHost.endsWith('.tanshu-online.pages.dev') || currentHost === 'tanshuonline.com' || currentHost === 'www.tanshuonline.com';
// The main site must call its own origin so Preview never falls through to Production.
// A separately hosted Premium Guides frontend may use its explicit API base.
const API = isMainTanshuSite ? currentOrigin : (buildEnv.VITE_PREMIUM_GUIDES_API_BASE || currentOrigin);

export default function PremiumGuidesShelf({language}:{language:'hi'|'en'}) {
 const hi=language==='hi';
 const [items,setItems]=useState<Item[]>([]);
 const [chosen,setChosen]=useState<{item:Item;kind:'blog'|'video'}|null>(null);
 const [phone,setPhone]=useState('');
 const [email,setEmail]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [opened,setOpened]=useState<any>(null);
 const [restoreOpen,setRestoreOpen]=useState(false);
 const [restoreRef,setRestoreRef]=useState('');
 const [restorePhone,setRestorePhone]=useState('');
 useEffect(()=>{fetch(API+'/api/premium-guides',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(d.success&&Array.isArray(d.guides))setItems(d.guides);}).catch(()=>{});},[]);
 const key=(id:string,kind:string)=>'pg_access_'+id+'_'+kind;
 const openPaid=async(item:Item,kind:'blog'|'video')=>{
  const token=localStorage.getItem(key(item.id,kind));if(!token){setNotice(hi?'इस ब्राउज़र में खरीद का एक्सेस नहीं मिला।':'No saved purchase access on this browser.');return;}
  setBusy(true);try{const r=await fetch(API+'/api/premium-guides/access',{method:'POST',headers:{Authorization:'Bearer '+token}});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||'Access unavailable');setOpened(d);}catch(e){setNotice(e instanceof Error?e.message:'Unable to open content.');}finally{setBusy(false);}
 };
 useEffect(()=>{const orderId=new URLSearchParams(location.search).get('pg_order_id');if(!orderId)return;let live=true;const savedPhone=sessionStorage.getItem('pg_checkout_phone_'+orderId)||'';(async()=>{setBusy(true);setNotice(hi?'भुगतान सत्यापित किया जा रहा है…':'Verifying payment…');try{const r=await fetch(API+'/api/premium-guides/verify-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId,customerPhone:savedPhone})});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||'Payment verification failed');if(d.isPaid&&d.accessToken){localStorage.setItem(key(d.guideId,d.contentType),d.accessToken);sessionStorage.removeItem('pg_checkout_phone_'+orderId);setNotice(hi?'भुगतान सत्यापित। अब गाइड खोल सकते हैं।':'Payment verified. You can now open your content.');}else setNotice(hi?'भुगतान अभी पुष्टि नहीं हुआ। कंटेंट लॉक रहेगा।':'Payment is not confirmed yet. Content remains locked.');}catch(e){if(live)setNotice(e instanceof Error?e.message:'Payment verification failed.');}finally{if(live){setBusy(false);const u=new URL(location.href);u.searchParams.delete('pg_order_id');history.replaceState({},'',u.toString());}}})();return()=>{live=false;};},[]);
 const restore=async()=>{
  const ref=restoreRef.trim().toUpperCase();const mobile=restorePhone.replace(/\D/g,'').slice(-10);
  if(mobile.length!==10||!/^PG_[A-F0-9]{32}$/.test(ref)){setNotice(hi?'सही Order Reference और 10 अंकों का मोबाइल नंबर डालें।':'Enter a valid order reference and registered 10-digit mobile.');return;}
  setBusy(true);setNotice('');
  try{const r=await fetch(API+'/api/premium-guides/verify-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:ref,customerPhone:mobile})});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||'Purchase restore failed.');if(!d.isPaid||!d.accessToken)throw new Error(hi?'इस ऑर्डर का भुगतान Cashfree से पुष्टि नहीं हुआ।':'Cashfree has not confirmed this order as paid.');localStorage.setItem(key(d.guideId,d.contentType),d.accessToken);setRestoreOpen(false);setNotice(hi?'खरीद का एक्सेस वापस मिल गया। गाइड में Open दबाएँ।':'Purchase access restored. Choose Open on the guide card.');}
  catch(e){setNotice(e instanceof Error?e.message:'Unable to restore purchase.');}
  finally{setBusy(false);}
 };
 const checkout=async()=>{
  if(!chosen)return;const mobile=phone.replace(/\D/g,'').slice(-10);if(mobile.length!==10){setNotice(hi?'10 अंकों का मोबाइल नंबर डालें।':'Enter a valid 10-digit mobile number.');return;}
  setBusy(true);setNotice('');
  try{
   const r=await fetch(API+'/api/premium-guides/create-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guideId:chosen.item.id,contentType:chosen.kind,customerPhone:mobile,customerEmail:email.trim()})});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||'Checkout could not start.');sessionStorage.setItem('pg_checkout_phone_'+d.orderId,mobile);
   const sdkWindow=window as unknown as {Cashfree?: (options:{mode:'sandbox'|'production'})=>{checkout:(options:{paymentSessionId:string;redirectTarget:string})=>Promise<any>}};
   if(!sdkWindow.Cashfree){await new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.src='https://sdk.cashfree.com/js/v3/cashfree.js';s.async=true;s.onload=()=>resolve();s.onerror=()=>reject(new Error('Cashfree SDK failed to load.'));document.head.appendChild(s);});}
   if(!sdkWindow.Cashfree)throw new Error('Cashfree SDK unavailable.');
   await sdkWindow.Cashfree({mode:d.environment==='production'?'production':'sandbox'}).checkout({paymentSessionId:d.paymentSessionId,redirectTarget:'_self'});
  }catch(e){setNotice(e instanceof Error?e.message:'Checkout failed.');setBusy(false);}
 };
 const showFree=(item:Item,kind:'blog'|'video')=>{if(kind==='video'&&item.video?.source_url){window.open(item.video.source_url,'_blank','noopener,noreferrer');return;}setOpened({contentType:'blog',guide:{title:item.title,content:item.blog?.content}});};
 const buttonStyle={border:'1px solid #d7b46d',borderRadius:9,padding:'8px 12px',background:'#fff8e8',color:'#513b19',fontWeight:700,cursor:'pointer'} as const;
 return <section style={{padding:'56px clamp(20px,8vw,120px)',background:'#f7f6f1'}} id="premium-guides-live">
  <div style={{fontSize:10,letterSpacing:2,color:'#a47d46',fontWeight:800}}>TANSHU ONLINE / PREMIUM LEARNING</div>
  <h2 style={{fontSize:30,color:'#1c2d3d',margin:'10px 0'}}>{hi?'प्रीमियम गाइड और वीडियो':'Premium guides & video lessons'}</h2>
  <p style={{color:'#71808a',marginBottom:12}}>{hi?'पढ़ें, सुनें और जरूरत के अनुसार वीडियो खरीदें।':'Read, listen and purchase video lessons when available.'}</p>
  <button style={buttonStyle} onClick={()=>setRestoreOpen(true)}>{hi?'पहले खरीदी गाइड Restore करें':'Already purchased? Restore access'}</button>
  {!items.length?<p style={{color:'#71808a'}}>{hi?'नई प्रकाशित गाइड जल्द यहाँ दिखाई देंगी।':'Published guides will appear here when the admin publishes them.'}</p>:<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:16}}>{items.map(item=><article key={item.id} style={{background:'#fff',border:'1px solid #e6dfd1',borderRadius:16,padding:20,boxShadow:'0 10px 25px #172b3c0a'}}>
   <div style={{fontSize:9,fontWeight:800,letterSpacing:1.5,color:'#b58d52'}}>{item.homepage_featured?'FEATURED GUIDE':'PREMIUM GUIDE'}</div><h3 style={{fontSize:19,color:'#203344',margin:'10px 0'}}>{item.title}</h3><p style={{fontSize:12,color:'#71808a',lineHeight:1.7}}>{item.description}</p>
   <div style={{display:'grid',gap:10,marginTop:16}}>
    {item.blog&&<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,borderTop:'1px solid #edf0f1',paddingTop:10}}><span><BookOpen size={15} style={{verticalAlign:'middle',marginRight:6}}/>{hi?'लिखित गाइड':'Written guide'}</span>{item.blog.access==='free'?<button style={buttonStyle} onClick={()=>showFree(item,'blog')}>{hi?'मुफ्त पढ़ें':'Read free'}</button>:localStorage.getItem(key(item.id,'blog'))?<button style={buttonStyle} onClick={()=>void openPaid(item,'blog')}>{hi?'खोलें':'Open'}</button>:<button style={buttonStyle} onClick={()=>{setChosen({item,kind:'blog'});setNotice('');}}>{hi?'खरीदें':'Buy'} · ₹{item.blog.price}</button>}</div>}
    {item.audio&&<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',borderTop:'1px solid #edf0f1',paddingTop:10}}><span><Headphones size={15} style={{verticalAlign:'middle',marginRight:6}}/>{hi?'ऑडियो':'Audio'}</span><a href={item.audio.source_url} target="_blank" rel="noreferrer" style={{color:'#936c35',fontWeight:700}}>{hi?'सुनें':'Listen'}</a></div>}
    {item.video&&<div style={{borderTop:'1px solid #edf0f1',paddingTop:14,display:'grid',gap:10}}>
     {item.video.status==='coming-soon'?<div style={{border:'1px solid #ead9b4',background:'#fbf6e9',borderRadius:12,padding:14,textAlign:'center'}}><Video size={22} style={{margin:'0 auto 8px',color:'#9b753b'}}/><strong style={{display:'block',color:'#6f542d'}}>{hi?'जल्द आ रहा है':'Coming Soon'}</strong><p style={{fontSize:12,color:'#71808a',margin:'6px 0 0'}}>{hi?'वीडियो कोर्स तैयार होते ही यहाँ उपलब्ध होगा। अभी कोई खरीद या भुगतान उपलब्ध नहीं है।':'The video course will appear here when it is ready. Purchasing and payment are not available yet.'}</p></div>:<>
     <div style={{display:'flex',alignItems:'center',gap:7,fontWeight:800,color:'#263b4c'}}><Video size={17}/>{hi?'पूरा वीडियो कोर्स':'Complete video course'}</div>
     {item.video.thumbnail_url&&<img src={item.video.thumbnail_url} alt={item.video.title||item.title} style={{width:'100%',maxHeight:170,objectFit:'cover',borderRadius:11,background:'#e8edf0'}}/>}
     <div><strong style={{color:'#203344'}}>{item.video.title||item.title}</strong><p style={{fontSize:12,color:'#71808a',lineHeight:1.65,margin:'5px 0'}}>{item.video.description}</p></div>
     {item.video.access==='paid'&&<div style={{fontSize:12,color:'#526273',background:'#f7f4ec',padding:'9px 11px',borderRadius:9}}>{hi?('खरीदने पर '+(item.video.lesson_count??1)+' वीडियो लेसन का एक्सेस मिलेगा।'):('One purchase includes '+(item.video.lesson_count??1)+' video lesson'+((item.video.lesson_count??1)===1?'':'s')+'. New lessons added to this course will be included automatically.')}</div>}
     <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
      <span style={{fontWeight:800,color:'#8c672f'}}>{item.video.access==='paid'?'₹'+item.video.price:(hi?'मुफ्त':'Free')}</span>
      {item.video.access==='free'?<button style={buttonStyle} onClick={()=>showFree(item,'video')}>{hi?'मुफ्त देखें':'Watch free'}</button>:item.video.lesson_count===0?<button disabled style={{...buttonStyle,opacity:.55,cursor:'not-allowed'}}>{hi?'वीडियो जल्द उपलब्ध होगा':'Course lessons coming soon'}</button>:localStorage.getItem(key(item.id,'video'))?<button style={buttonStyle} onClick={()=>void openPaid(item,'video')}>{hi?'कोर्स खोलें':'Open course'}</button>:<button style={buttonStyle} onClick={()=>{setChosen({item,kind:'video'});setNotice('');}}>{hi?'पूरा कोर्स खरीदें':'Buy full course'} · ₹{item.video.price}</button>}
     </div>
     </>}
    </div>}
   </div>
  </article>)}</div>}
  {notice&&<p role="status" style={{marginTop:16,color:'#765321'}}>{notice}</p>}
  {restoreOpen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setRestoreOpen(false)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent'}} aria-label="Close"><X/></button><h3>{hi?'खरीदी हुई गाइड Restore करें':'Restore a previous purchase'}</h3><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>Order reference<input value={restoreRef} onChange={e=>setRestoreRef(e.target.value)} placeholder="PG_..." style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Registered mobile<input value={restorePhone} onChange={e=>setRestorePhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><button disabled={busy} onClick={()=>void restore()} style={{...buttonStyle,width:'100%',marginTop:14}}>{busy?'Please wait…':(hi?'Restore करें':'Restore access')}</button></div></div>}
  {chosen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setChosen(null)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent',cursor:'pointer'}} aria-label="Close"><X/></button><div style={{fontSize:10,color:'#a47d46',fontWeight:800,letterSpacing:1}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:5}}/>CASHFREE SANDBOX</div><h3>{chosen.item.title}</h3><p>{chosen.kind==='blog'?'Written guide':'Video lesson'} · ₹{chosen.kind==='blog'?chosen.item.blog?.price:chosen.item.video?.price}</p><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>Mobile number<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="name@example.com" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><p style={{fontSize:11,color:'#75828a',marginTop:14}}>Cashfree payment is verified server-side. No Gmail sign-in required.</p><button disabled={busy} onClick={()=>void checkout()} style={{...buttonStyle,width:'100%',marginTop:10,background:'#e8b94e'}}>{busy?'Please wait…':'Pay with Cashfree'}</button></div></div>}
  {opened&&<div style={{position:'fixed',inset:0,zIndex:1001,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(760px,100%)',maxHeight:'85vh',overflow:'auto',position:'relative'}}><button onClick={()=>setOpened(null)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent'}} aria-label="Close"><X/></button><h2>{opened.guide?.title}</h2>{opened.contentType==='blog'?(typeof opened.guide?.content?.markdown==='string'?<div style={{lineHeight:1.9}}>{opened.guide.content.markdown.split(/\n\s*\n/).filter((p:string)=>p.trim()).map((p:string,i:number)=><p key={i} style={{margin:'0 0 14px',whiteSpace:'pre-wrap'}}>{p}</p>)}</div>:<pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',lineHeight:1.8}}>{JSON.stringify(opened.guide?.content,null,2)}</pre>):<><p>{opened.guide?.description}</p><div style={{display:'grid',gap:10}}>{(opened.guide?.lessons||[]).map((lesson:any)=><div key={lesson.id} style={{border:'1px solid #e4e8eb',borderRadius:12,padding:13,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>{lesson.thumbnailUrl&&<img src={lesson.thumbnailUrl} alt="" style={{width:82,height:58,objectFit:'cover',borderRadius:8}}/>}<div style={{flex:1}}><strong>{hi?'लेसन':'Lesson'} {lesson.lessonNumber}: {lesson.title}</strong>{lesson.description&&<p style={{fontSize:12,color:'#71808a',margin:'4px 0 0'}}>{lesson.description}</p>}</div><a href={lesson.sourceUrl} target="_blank" rel="noreferrer" style={{...buttonStyle,textDecoration:'none',whiteSpace:'nowrap'}}>{hi?'देखें':'Watch'}</a></div>)}</div><p style={{fontSize:12,color:'#71808a'}}>{opened.guide?.sharingNotice}</p></>}</div></div>}
 </section>;
}
