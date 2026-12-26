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
 useEffect(()=>{const onBuy=(event:Event)=>{const guideId=(event as CustomEvent<{guideId:string}>).detail?.guideId;const item=items.find(entry=>entry.id===guideId||entry.slug===guideId);if(!item?.video||item.video.status==='coming-soon'||item.video.lesson_count===0){setNotice(hi?'इस गाइड का वीडियो अभी खरीदने के लिए उपलब्ध नहीं है।':'This guide video is not available for purchase yet.');return;}setChosen({item,kind:'video'});setNotice('');};window.addEventListener('premium-guides:buy-video',onBuy);return()=>window.removeEventListener('premium-guides:buy-video',onBuy);},[items,hi]);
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
 return <section className="purchase-restore-entry" aria-label={hi?'खरीद एक्सेस वापस पाएं':'Restore a previous purchase'}>
  <button type="button" className="guide-read-button" onClick={()=>setRestoreOpen(true)}>{hi?'पहले खरीदी गाइड Restore करें':'Restore a previous purchase'}</button>
  {notice&&<p role="status" style={{marginTop:12,color:'#765321'}}>{notice}</p>}
  {restoreOpen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setRestoreOpen(false)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent'}} aria-label="Close"><X/></button><h3>{hi?'खरीदी हुई गाइड Restore करें':'Restore a previous purchase'}</h3><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>Order reference<input value={restoreRef} onChange={e=>setRestoreRef(e.target.value)} placeholder="PG_..." style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Registered mobile<input value={restorePhone} onChange={e=>setRestorePhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><button disabled={busy} onClick={()=>void restore()} style={{...buttonStyle,width:'100%',marginTop:14}}>{busy?'Please wait…':(hi?'Restore करें':'Restore access')}</button></div></div>}
  {chosen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setChosen(null)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent',cursor:'pointer'}} aria-label="Close"><X/></button><div style={{fontSize:10,color:'#a47d46',fontWeight:800,letterSpacing:1}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:5}}/>CASHFREE SANDBOX</div><h3>{chosen.item.title}</h3><p>{chosen.kind==='blog'?'Written guide':'Video lesson'} · ₹{chosen.kind==='blog'?chosen.item.blog?.price:chosen.item.video?.price}</p><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>Mobile number<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="name@example.com" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><p style={{fontSize:11,color:'#75828a',marginTop:14}}>Cashfree payment is verified server-side. No Gmail sign-in required.</p><button disabled={busy} onClick={()=>void checkout()} style={{...buttonStyle,width:'100%',marginTop:10,background:'#e8b94e'}}>{busy?'Please wait…':'Pay with Cashfree'}</button></div></div>}
  {opened&&<div style={{position:'fixed',inset:0,zIndex:1001,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(760px,100%)',maxHeight:'85vh',overflow:'auto',position:'relative'}}><button onClick={()=>setOpened(null)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent'}} aria-label="Close"><X/></button><h2>{opened.guide?.title}</h2>{opened.contentType==='blog'?(typeof opened.guide?.content?.markdown==='string'?<div style={{lineHeight:1.9}}>{opened.guide.content.markdown.split(/\\n\\s*\\n/).filter((p:string)=>p.trim()).map((p:string,i:number)=><p key={i} style={{margin:'0 0 14px',whiteSpace:'pre-wrap'}}>{p}</p>)}</div>:<pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',lineHeight:1.8}}>{JSON.stringify(opened.guide?.content,null,2)}</pre>):<><p>{opened.guide?.description}</p><div style={{display:'grid',gap:10}}>{(opened.guide?.lessons||[]).map((lesson:any)=><div key={lesson.id} style={{border:'1px solid #e4e8eb',borderRadius:12,padding:13,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>{lesson.thumbnailUrl&&<img src={lesson.thumbnailUrl} alt="" style={{width:82,height:58,objectFit:'cover',borderRadius:8}}/>}<div style={{flex:1}}><strong>{hi?'लेसन':'Lesson'} {lesson.lessonNumber}: {lesson.title}</strong>{lesson.description&&<p style={{fontSize:12,color:'#71808a',margin:'4px 0 0'}}>{lesson.description}</p>}</div><a href={lesson.sourceUrl} target="_blank" rel="noreferrer" style={{...buttonStyle,textDecoration:'none',whiteSpace:'nowrap'}}>{hi?'देखें':'Watch'}</a></div>)}</div><p style={{fontSize:12,color:'#71808a'}}>{opened.guide?.sharingNotice}</p></>}</div></div>}
 </section>;
}
