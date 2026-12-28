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
 const saveAccess=(guideId:string,token:string,guideSlug?:string)=>{localStorage.setItem(tokenKey(guideId),token);if(guideSlug)localStorage.setItem(tokenKey(guideSlug),token);};
 useEffect(()=>{if(!API){setNotice(hi?'Preview API configure नहीं है।':'Preview API is not configured.');return;}fetch(API+'/api/premium-guides',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(d.success&&Array.isArray(d.guides))setItems(d.guides);}).catch(()=>setNotice(hi?'गाइड सूची लोड नहीं हो सकी।':'Unable to load the guide catalogue.'));},[hi]);
 useEffect(()=>{const open=()=>setRestoreOpen(true);window.addEventListener('premium-guides:open-restore',open);return()=>window.removeEventListener('premium-guides:open-restore',open);},[]);
 useEffect(()=>{const buy=(event:Event)=>{const guideId=(event as CustomEvent<{guideId:string}>).detail?.guideId;const item=items.find(x=>x.id===guideId||x.slug===guideId);setChosen(item||{id:guideId,slug:guideId,title:guideId==='aadhaar-dob'?(hi?'आधार कार्ड में जन्मतिथि सुधार':'Aadhaar date of birth correction'):(hi?'आधार में नाम और सरनेम सुधार':'Aadhaar name and surname correction'),description:''});setNotice('');};window.addEventListener('premium-guides:buy-written-audio',buy);return()=>window.removeEventListener('premium-guides:buy-written-audio',buy);},[items,hi]);
 useEffect(()=>{
  const params=new URLSearchParams(location.search);const orderId=params.get('pg_package_order_id');if(!orderId)return;
  let live=true;const savedPhone=sessionStorage.getItem('pg_package_phone_'+orderId)||'';
  (async()=>{setBusy(true);setNotice(hi?'Cashfree भुगतान सत्यापित किया जा रहा है…':'Verifying Cashfree payment…');try{
   if(!API)throw new Error('Preview API is not configured.');
   const response=await fetch(API+'/api/premium-guides/verify-package-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId,customerPhone:savedPhone})});
   const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Payment verification failed.');
   if(result.isPaid&&result.accessToken){saveAccess(result.guideId,result.accessToken,result.guideSlug);sessionStorage.removeItem('pg_package_phone_'+orderId);if(live)setNotice(hi?'भुगतान verify हो गया। गाइड खोलने पर access मिलेगा।':'Payment verified. Open the guide to access your purchase.');}
   else if(live)setNotice(hi?'भुगतान की पुष्टि अभी नहीं हुई; गाइड locked रहेगी।':'Payment is not confirmed yet; the guide remains locked.');
  }catch(e){if(live)setNotice(e instanceof Error?e.message:'Payment verification failed.');}finally{if(live){setBusy(false);const u=new URL(location.href);u.searchParams.delete('pg_package_order_id');history.replaceState({},'',u.toString());}}})();
  return()=>{live=false;};
 },[hi]);
 const restore=async()=>{
  const ref=restoreRef.trim().toUpperCase();const mobile=restorePhone.replace(/\D/g,'').slice(-10);
  if(mobile.length!==10||!/^PGP_[A-F0-9]{32}$/.test(ref)){setNotice(hi?'PGP_ से शुरू सही Order Reference और 10 अंकों का मोबाइल डालें।':'Enter a valid PGP_ order reference and registered 10-digit mobile.');return;}
  setBusy(true);setNotice('');
  try{const response=await fetch(API+'/api/premium-guides/verify-package-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:ref,customerPhone:mobile})});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Purchase restore failed.');if(!result.isPaid||!result.accessToken)throw new Error(hi?'Cashfree ने इस ऑर्डर को paid confirm नहीं किया।':'Cashfree has not confirmed this order as paid.');saveAccess(result.guideId,result.accessToken,result.guideSlug);setRestoreOpen(false);setNotice(hi?'खरीद का access वापस मिल गया। अब संबंधित गाइड खोलें।':'Purchase access restored. Open the relevant guide to continue.');}
  catch(e){setNotice(e instanceof Error?e.message:'Unable to restore purchase.');}finally{setBusy(false);}
 };
 const checkout=async()=>{
  if(!chosen)return;const mobile=phone.replace(/\D/g,'').slice(-10);if(mobile.length!==10){setNotice(hi?'10 अंकों का मोबाइल नंबर डालें।':'Enter a valid 10-digit mobile number.');return;}
  setBusy(true);setNotice('');
  try{
   const response=await fetch(API+'/api/premium-guides/create-package-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guideId:chosen.slug||chosen.id,packageType:'written_audio',customerPhone:mobile,customerEmail:email.trim()})});
   const responseText=await response.text();let result:any=null;try{result=responseText?JSON.parse(responseText):null;}catch{throw new Error('Checkout API returned an invalid response (HTTP '+response.status+'). Please check the Preview Pages Function logs.');}
   if(!result||!response.ok||!result.success)throw new Error(result?.error||('Checkout API returned an empty response (HTTP '+response.status+'). Please check Preview configuration and Pages Function logs.'));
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
  {chosen&&<div style={{position:'fixed',inset:0,zIndex:1000,background:'#070b12e8',display:'grid',placeItems:'center',padding:16,backdropFilter:'blur(8px)'}}><div style={{width:'min(500px,100%)',maxHeight:'92vh',overflowY:'auto',borderRadius:20,border:'1px solid #bd8e3d',background:'#111820',color:'#fff',boxShadow:'0 28px 90px #0009',position:'relative'}}><button onClick={()=>setChosen(null)} style={{position:'absolute',right:14,top:14,border:'1px solid #ffffff30',borderRadius:9,width:34,height:34,background:'#202a35',color:'#fff',cursor:'pointer'}} aria-label="Close"><X size={17}/></button><div style={{padding:'22px 24px',background:'linear-gradient(115deg,#20242c,#4b1c1c 60%,#9b591d)',borderBottom:'1px solid #c29345'}}><div style={{fontSize:10,color:'#f5cf76',fontWeight:900,letterSpacing:1.5}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:6}}/>TANSHU ONLINE · SECURE CHECKOUT</div><h3 style={{fontSize:22,lineHeight:1.3,margin:'14px 40px 6px 0',color:'#fff'}}>{chosen.title}</h3><p style={{margin:0,color:'#f0dfc5',fontSize:12}}>{hi?'केवल लिखित गाइड':'Written guide only'}</p></div><div style={{padding:22}}>
  <div style={{display:'flex',alignItems:'end',justifyContent:'space-between',gap:12,padding:16,borderRadius:14,border:'1px solid #c2934566',background:'linear-gradient(130deg,#38251c,#181e25)'}}>
   <div>
    <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
     <small style={{color:'#e6c16e',fontWeight:900,letterSpacing:1}}>{hi?'अभी उपलब्ध':'AVAILABLE NOW'}</small>
     <span style={{padding:'4px 7px',borderRadius:99,background:'#244334',color:'#a8e5bc',fontSize:10,fontWeight:900}}>{hi?'लिखित गाइड':'WRITTEN GUIDE'}</span>
    </div>
    <div style={{display:'flex',alignItems:'baseline',gap:9,marginTop:5}}><strong style={{fontSize:34,fontWeight:950,color:'#ffe19b',lineHeight:1.2}}>₹49</strong></div>
    <b style={{fontSize:13}}>{hi?'केवल Written Guide':'Written Guide only'}</b>
   </div>
   <span style={{padding:'6px 9px',borderRadius:99,background:'#244334',color:'#a8e5bc',fontSize:10,fontWeight:900}}>{hi?'एक बार भुगतान':'ONE-TIME'}</span>
  </div>
  <ul style={{paddingLeft:19,color:'#d3dae1',fontSize:12,lineHeight:1.9,margin:'14px 0 18px'}}>
   <li>{hi?'पूरी लिखित गाइड और केस के अनुसार चरण-दर-चरण निर्देश':'Complete written guide with case-based, step-by-step instructions'}</li>
   <li>{hi?'दस्तावेज़ चेकलिस्ट और संबंधित आधिकारिक लिंक':'Document checklist and relevant official links'}</li>
   <li>{hi?'भुगतान की server-side पुष्टि के बाद गाइड का access':'Guide access after server-side payment verification'}</li>
  </ul>
  <div style={{padding:14,borderRadius:12,background:'#1b232c',border:'1px solid #ffffff18'}}>
   <b style={{fontSize:11,color:'#f1cb72'}}>{hi?'ऑडियो और वीडियो की स्थिति':'AUDIO & VIDEO AVAILABILITY'}</b>
   <p style={{fontSize:11,color:'#d5dce4',lineHeight:1.7,margin:'9px 0 0'}}>{hi?'ऑडियो अभी उपलब्ध नहीं है। भविष्य में जोड़ा जा सकता है और मौजूदा Written Guide खरीदारों को बिना अतिरिक्त शुल्क दिया जा सकता है।':'Audio is not available yet. It may be added in the future at no extra charge to existing Written Guide buyers.'}</p>
   <p style={{fontSize:11,color:'#d5dce4',lineHeight:1.7,margin:'8px 0 0'}}>{hi?'वीडियो और Bundle अभी Coming Soon हैं। इनके लिए खरीदारी बंद है; कोई भविष्य की कीमत अभी घोषित नहीं है।':'Video and Bundle are Coming Soon and cannot be purchased. No future price is being advertised yet.'}</p>
  </div>
 <label style={{display:'block',marginTop:17,fontSize:12,fontWeight:800,color:'#e8edf2'}}>{hi?'मोबाइल नंबर *':'Mobile number *'}<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={10} inputMode="numeric" placeholder="10-digit mobile" style={{display:'block',width:'100%',boxSizing:'border-box',padding:12,border:'1px solid #58616b',borderRadius:9,marginTop:6,background:'#0c1219',color:'#fff'}}/></label><label style={{display:'block',marginTop:11,fontSize:12,fontWeight:800,color:'#e8edf2'}}>Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="name@example.com" style={{display:'block',width:'100%',boxSizing:'border-box',padding:12,border:'1px solid #58616b',borderRadius:9,marginTop:6,background:'#0c1219',color:'#fff'}}/></label><p style={{fontSize:10,color:'#b5bec8',lineHeight:1.6,margin:'12px 0'}}>{hi?'* भुगतान सफल होने के बाद Cashfree से server-side verification होगी। Gmail login/OTP नहीं चाहिए।':'* Cashfree verifies payment server-side before access is granted. No Gmail sign-in or OTP required.'}</p>{notice&&chosen&&<p role="alert" style={{margin:"12px 0",padding:"10px 12px",border:"1px solid #e2a15a",borderRadius:9,background:"#3a211c",color:"#ffd7a1",fontSize:12,lineHeight:1.6,overflowWrap:"anywhere"}}>{notice}</p>}<button disabled={busy} onClick={()=>void checkout()} style={{width:'100%',border:'1px solid #f4d27b',borderRadius:12,padding:'15px 18px',background:'linear-gradient(100deg,#a82e25,#d28b25 58%,#f0c85f)',color:'#15191f',fontSize:15,fontWeight:950,letterSpacing:.3,cursor:busy?'wait':'pointer',boxShadow:'0 10px 26px #b66e2a40'}}>{busy?(hi?'कृपया प्रतीक्षा करें…':'Please wait…'):(hi?'अभी खरीदें · PAY ₹49':'BUY NOW · PAY ₹49')}</button></div></div></div>}
 </section>;
}
