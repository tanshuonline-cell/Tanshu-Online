import { useEffect, useState } from 'react';
import { LockKeyhole, X } from 'lucide-react';

type Item={id:string;slug:string;title:string;description:string;blog?:{access:'free'|'paid';price:number}|null;video?:{status?:'coming-soon'|'available'}|null};
const host=typeof window!=='undefined'?window.location.hostname:'';
const origin=typeof window!=='undefined'?window.location.origin:'';
const env=(import.meta as any).env||{};
const isPreview=host==='tanshu-premium-guides.pages.dev'||host.endsWith('.tanshu-premium-guides.pages.dev');
const isMain=host==='tanshu-online.pages.dev'||host.endsWith('.tanshu-online.pages.dev')||host==='tanshuonline.com'||host==='www.tanshuonline.com';
const API=(isPreview||isMain)?origin:(env.VITE_PREMIUM_GUIDES_API_BASE||'');
const tokenKey=(id:string)=>'pg_package_access_'+id;

export default function PremiumGuidesShelf({language}:{language:'hi'|'en'}){
 const hi=language==='hi';
 const [items,setItems]=useState<Item[]>([]);
 const [chosen,setChosen]=useState<Item|null>(null);
 const [phone,setPhone]=useState('');
 const [email,setEmail]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [restoreOpen,setRestoreOpen]=useState(false);
 const [restoreRef,setRestoreRef]=useState('');
 const [restorePhone,setRestorePhone]=useState('');
 const saveAccess=(guideId:string,token:string)=>{localStorage.setItem(tokenKey(guideId),token);const item=items.find(x=>x.id===guideId||x.slug===guideId);if(item)localStorage.setItem(tokenKey(item.slug),token);};
 useEffect(()=>{if(!API){setNotice(hi?'Preview API configure नहीं है।':'Preview API is not configured.');return;}fetch(API+'/api/premium-guides',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(d.success&&Array.isArray(d.guides))setItems(d.guides);}).catch(()=>setNotice(hi?'गाइड सूची लोड नहीं हो सकी।':'Unable to load the guide catalogue.'));},[hi]);
 useEffect(()=>{const open=()=>setRestoreOpen(true);window.addEventListener('premium-guides:open-restore',open);return()=>window.removeEventListener('premium-guides:open-restore',open);},[]);
 useEffect(()=>{const buy=(event:Event)=>{const guideId=(event as CustomEvent<{guideId:string}>).detail?.guideId;const item=items.find(x=>x.id===guideId||x.slug===guideId);if(!item){setNotice(hi?'यह गाइड अभी catalogue में उपलब्ध नहीं है।':'This guide is not currently in the catalogue.');return;}setChosen(item);setNotice('');};window.addEventListener('premium-guides:buy-written-audio',buy);return()=>window.removeEventListener('premium-guides:buy-written-audio',buy);},[items,hi]);
 useEffect(()=>{
  const params=new URLSearchParams(location.search);const orderId=params.get('pg_package_order_id');if(!orderId)return;
  let live=true;const savedPhone=sessionStorage.getItem('pg_package_phone_'+orderId)||'';
  (async()=>{setBusy(true);setNotice(hi?'Cashfree भुगतान सत्यापित किया जा रहा है…':'Verifying Cashfree payment…');try{
   if(!API)throw new Error('Preview API is not configured.');
   const response=await fetch(API+'/api/premium-guides/verify-package-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId,customerPhone:savedPhone})});
   const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Payment verification failed.');
   if(result.isPaid&&result.accessToken){saveAccess(result.guideId,result.accessToken);sessionStorage.removeItem('pg_package_phone_'+orderId);if(live)setNotice(hi?'भुगतान verify हो गया। गाइड खोलने पर access मिलेगा।':'Payment verified. Open the guide to access your purchase.');}
   else if(live)setNotice(hi?'भुगतान की पुष्टि अभी नहीं हुई; गाइड locked रहेगी।':'Payment is not confirmed yet; the guide remains locked.');
  }catch(e){if(live)setNotice(e instanceof Error?e.message:'Payment verification failed.');}finally{if(live){setBusy(false);const u=new URL(location.href);u.searchParams.delete('pg_package_order_id');history.replaceState({},'',u.toString());}}})();
  return()=>{live=false;};
 },[hi,items]);
 const restore=async()=>{
  const ref=restoreRef.trim().toUpperCase();const mobile=restorePhone.replace(/\D/g,'').slice(-10);
  if(mobile.length!==10||!/^PGP_[A-F0-9]{32}$/.test(ref)){setNotice(hi?'PGP_ से शुरू सही Order Reference और 10 अंकों का मोबाइल डालें।':'Enter a valid PGP_ order reference and registered 10-digit mobile.');return;}
  setBusy(true);setNotice('');
  try{const response=await fetch(API+'/api/premium-guides/verify-package-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:ref,customerPhone:mobile})});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Purchase restore failed.');if(!result.isPaid||!result.accessToken)throw new Error(hi?'Cashfree ने इस ऑर्डर को paid confirm नहीं किया।':'Cashfree has not confirmed this order as paid.');saveAccess(result.guideId,result.accessToken);setRestoreOpen(false);setNotice(hi?'खरीद का access वापस मिल गया। अब संबंधित गाइड खोलें।':'Purchase access restored. Open the relevant guide to continue.');}
  catch(e){setNotice(e instanceof Error?e.message:'Unable to restore purchase.');}finally{setBusy(false);}
 };
 const checkout=async()=>{
  if(!chosen)return;const mobile=phone.replace(/\D/g,'').slice(-10);if(mobile.length!==10){setNotice(hi?'10 अंकों का मोबाइल नंबर डालें।':'Enter a valid 10-digit mobile number.');return;}
  setBusy(true);setNotice('');
  try{
   const response=await fetch(API+'/api/premium-guides/create-package-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guideId:chosen.id,packageType:'written_audio',customerPhone:mobile,customerEmail:email.trim()})});
   const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Checkout could not start.');
   sessionStorage.setItem('pg_package_phone_'+result.orderId,mobile);
   const w=window as unknown as {Cashfree?: (options:{mode:'sandbox'|'production'})=>{checkout:(options:{paymentSessionId:string;redirectTarget:string})=>Promise<any>}};
   if(!w.Cashfree){await new Promise<void>((resolve,reject)=>{const script=document.createElement('script');script.src='https://sdk.cashfree.com/js/v3/cashfree.js';script.async=true;script.onload=()=>resolve();script.onerror=()=>reject(new Error('Cashfree SDK failed to load.'));document.head.appendChild(script);});}
   if(!w.Cashfree)throw new Error('Cashfree SDK unavailable.');
   await w.Cashfree({mode:result.environment==='production'?'production':'sandbox'}).checkout({paymentSessionId:result.paymentSessionId,redirectTarget:'_self'});
  }catch(e){setNotice(e instanceof Error?e.message:'Checkout failed.');setBusy(false);}
 };
 const button={border:'1px solid #d7b46d',borderRadius:9,padding:'10px 13px',background:'#fff8e8',color:'#513b19',fontWeight:750,cursor:'pointer'} as const;
 return <section className="pg-restore-host" aria-label={hi?'खरीद एक्सेस वापस पाएं':'Restore a previous purchase'}>
  {notice&&<p role="status" style={{marginTop:12,color:'#765321'}}>{notice}</p>}
  {restoreOpen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setRestoreOpen(false)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent'}} aria-label="Close"><X/></button><h3>{hi?'खरीदी हुई गाइड Restore करें':'Restore a previous purchase'}</h3><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>Order reference<input value={restoreRef} onChange={e=>setRestoreRef(e.target.value)} placeholder="PGP_..." style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Registered mobile<input value={restorePhone} onChange={e=>setRestorePhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><button disabled={busy} onClick={()=>void restore()} style={{...button,width:'100%',marginTop:14}}>{busy?'Please wait…':(hi?'Restore करें':'Restore access')}</button></div></div>}
  {chosen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#071421bb',display:'grid',placeItems:'center',padding:16}}><div style={{background:'#fff',borderRadius:18,padding:24,width:'min(440px,100%)',position:'relative'}}><button onClick={()=>setChosen(null)} style={{position:'absolute',right:12,top:12,border:0,background:'transparent',cursor:'pointer'}} aria-label="Close"><X/></button><div style={{fontSize:10,color:'#a47d46',fontWeight:800,letterSpacing:1}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:5}}/>CASHFREE PAYMENT</div><h3>{chosen.title}</h3><p>{hi?'लिखित गाइड + ऑडियो':'Written guide + audio'} · ₹49</p><label style={{display:'block',marginTop:14,fontSize:12,fontWeight:700}}>{hi?'मोबाइल नंबर':'Mobile number'}<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><label style={{display:'block',marginTop:12,fontSize:12,fontWeight:700}}>Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="name@example.com" style={{display:'block',width:'100%',padding:12,border:'1px solid #d8dfe3',borderRadius:9,marginTop:5}}/></label><p style={{fontSize:11,color:'#75828a',marginTop:14}}>{hi?'Cashfree भुगतान server पर verify होगा। Gmail sign-in जरूरी नहीं।':'Cashfree payment is verified server-side. No Gmail sign-in required.'}</p><button disabled={busy} onClick={()=>void checkout()} style={{...button,width:'100%',marginTop:10,background:'#e8b94e'}}>{busy?'Please wait…':(hi?'₹49 भुगतान करें':'Pay ₹49 with Cashfree')}</button></div></div>}
 </section>;
}
