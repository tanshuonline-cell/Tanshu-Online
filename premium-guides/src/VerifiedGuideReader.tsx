import { useEffect, useState } from 'react';
import AadhaarDobGuide from './AadhaarDobGuide';
import { ArrowLeft, BookOpen, ExternalLink, Headphones, LockKeyhole, ShieldCheck } from 'lucide-react';

type Props={guideId:string;apiBase:string;language:'hi'|'en';brandDp?:string|null;thumbnailUrl?:string|null;onLanguageChange:()=>void;onClose:()=>void};
const accessKey=(id:string)=>'pg_package_access_'+id;
function diagnosticFor(status:number,error:string):string{
 const e=String(error||'').toLowerCase();
 if(status===401)return 'API_REJECTED · HTTP 401 · TOKEN_INVALID_OR_EXPIRED';
 if(status===403&&e.includes('package order'))return 'API_REJECTED · HTTP 403 · ORDER_NOT_ACTIVE_OR_GUIDE_ID_MISMATCH';
 if(status===403&&e.includes('entitlement'))return 'API_REJECTED · HTTP 403 · NO_ACTIVE_ENTITLEMENT';
 if(status===404)return 'API_REJECTED · HTTP 404 · GUIDE_NOT_PUBLISHED_OR_NOT_FOUND';
 if(status===409)return 'API_REJECTED · HTTP 409 · PURCHASED_CONTENT_NOT_CONFIGURED';
 if(status===503)return 'API_REJECTED · HTTP 503 · SERVER_CONFIGURATION_OR_CONTENT_UNAVAILABLE';
 if(status>=500)return 'API_REJECTED · HTTP '+status+' · SERVER_ERROR';
 return 'API_REJECTED · HTTP '+status+' · ACCESS_DENIED';
}

function pick(value:any,hi:boolean):string{
 if(Array.isArray(value))return String(value[hi?0:1]??value[0]??'');
 return String(value??'');
}
function LinkList({items,hi}:{items:any[];hi:boolean}){
 if(!Array.isArray(items)||!items.length)return null;
 return <ul style={{display:'grid',gap:9,paddingLeft:20}}>{items.map((item:any,i:number)=>{
  const label=pick(item.label,hi)||String(item.label||'Official source');
  return <li key={i}>{item.url?<a href={item.url} target="_blank" rel="noreferrer" style={{color:'#a8792f',fontWeight:650}}>{label} <ExternalLink size={13}/></a>:label}</li>;
 })}</ul>;
}
export default function VerifiedGuideReader({guideId,apiBase,language,brandDp,thumbnailUrl,onLanguageChange,onClose}:Props){
 const hi=language==='hi';
 const [access,setAccess]=useState<any>(null);
 const [busy,setBusy]=useState(true);
 const [error,setError]=useState('');
 const [diagnostic,setDiagnostic]=useState('');
 const [selected,setSelected]=useState(0);
 const [region,setRegion]=useState('');
 const [district,setDistrict]=useState('');
 const data=access?.guide?.content?.serverContent||{};
 const cases=Array.isArray(data.caseGuidance)?data.caseGuidance:[];
 const current=cases[selected]||null;
 const routeKeys=['home','centre','verify'];
 const routeTitles=Array.isArray(data.routeTitles)?data.routeTitles:[['तैयारी','Preparation'],['केंद्र पर अनुरोध','At the centre'],['जाँच और अगला कदम','Review and next step']];
 const links=Array.isArray(data.officialLinks)?data.officialLinks:[];
 const audio=access?.guide?.audio;
 const title=access?.guide?.title||(guideId==='aadhaar-dob'?'Aadhaar DOB correction':'Aadhaar name correction');
 const accent='#c99a4d';
 useEffect(()=>{
  let live=true;
  (async()=>{
   setBusy(true);setError('');setDiagnostic('जाँच शुरू · CHECKING_ACCESS');
   const safeDecode=(value:string)=>{
    try{
     const raw=value.split('.')[0];
     const normalized=raw.replace(/-/g,'+').replace(/_/g,'/');
     const padded=normalized+'='.repeat((4-normalized.length%4)%4);
     return JSON.parse(atob(padded));
    }catch{return null;}
   };
   const routeFor=(...values:string[])=>{
    const raw=values.filter(Boolean).join(' ').trim().toLowerCase().replace(/[_\s]+/g,'-');
    if(raw.includes('aadhaar')&&(raw.includes('dob')||raw.includes('date-of-birth')||raw.includes('birth-date')))return 'aadhaar-dob';
    if(raw.includes('aadhaar')&&(raw.includes('name')||raw.includes('surname')))return 'aadhaar-name';
    return '';
   };
   let matchedGuide:any=null;
   const candidateMap=new Map<string,{token:string;key:string;claim:any}>();
   let catalogueStatus='NOT_CHECKED';
   try{
    if(apiBase){
     const catalogueResponse=await fetch(apiBase+'/api/premium-guides',{cache:'no-store'});
     if(catalogueResponse.ok){
      const catalogue=await catalogueResponse.json();
      const rows=Array.isArray(catalogue?.guides)?catalogue.guides:[];
      matchedGuide=rows.find((row:any)=>routeFor(row.slug||'',row.id||'',row.title||'')===guideId||String(row.slug||'')===guideId)||null;
      catalogueStatus=matchedGuide?'MATCHED_GUIDE':'GUIDE_NOT_IN_CATALOGUE';
     }else catalogueStatus='CATALOGUE_HTTP_'+catalogueResponse.status;
    }else catalogueStatus='API_BASE_MISSING';
    const preferredKeys=[guideId,matchedGuide?.id,matchedGuide?.slug,matchedGuide?routeFor(matchedGuide.slug||'',matchedGuide.id||'',matchedGuide.title||''):null].filter(Boolean).map(String);
    for(const key of preferredKeys){
     const saved=localStorage.getItem(accessKey(key));
     if(saved&&!candidateMap.has(saved))candidateMap.set(saved,{token:saved,key,claim:safeDecode(saved)});
    }
    // Check both persistent and same-tab storage. Never expose token values or private claims.
    for(const storage of [localStorage,sessionStorage]){
     for(let i=0;i<storage.length;i++){
      const key=storage.key(i)||'';
      if(!key.startsWith('pg_package_access_'))continue;
      const saved=storage.getItem(key)||'';
      if(saved&&!candidateMap.has(saved))candidateMap.set(saved,{token:saved,key:key.slice('pg_package_access_'.length),claim:safeDecode(saved)});
     }
    }
   }catch{
    if(live){setAccess(null);setDiagnostic('LOCAL_STORAGE_OR_CATALOGUE_CHECK_FAILED');setError(hi?'ब्राउज़र की सुरक्षित खरीद जानकारी पढ़ी नहीं जा सकी।':'Could not inspect saved purchase access.');setBusy(false);}return;
   }
   const candidates=[...candidateMap.values()];
   if(!candidates.length){
    if(live){setAccess(null);setDiagnostic('TOKEN_FOUND: NO · CATALOGUE: '+catalogueStatus+' · RESULT: TOKEN_NOT_FOUND');setBusy(false);}return;
   }
   const expectedId=matchedGuide?.id?String(matchedGuide.id):'';
   const matchingCandidates=candidates.filter(c=>!expectedId||String(c.claim?.guideId||'')===expectedId);
   const ordered=[...matchingCandidates,...candidates.filter(c=>!matchingCandidates.includes(c))];
   const summaries=ordered.map(c=>{
    const claim=c.claim||{};
    const idMatch=expectedId?String(claim.guideId||'')===expectedId:'UNKNOWN';
    const expired=typeof claim.exp==='number'?claim.exp<Date.now():'UNKNOWN';
    return {token:c.token,key:c.key,idMatch,expired,hasEntitlements:Array.isArray(claim.entitlements)&&claim.entitlements.includes('written')};
   });
   if(!apiBase){
    if(live){setAccess(null);setDiagnostic('TOKEN_FOUND: YES · CANDIDATES: '+candidates.length+' · GUIDE_ID_MATCH: '+(summaries.some(x=>x.idMatch===true)?'YES':expectedId?'NO':'UNKNOWN')+' · API_BASE_MISSING');setError(hi?'Preview API configure नहीं है।':'Preview API is not configured.');setBusy(false);}return;
   }
   let lastFailure='NO_SERVER_RESPONSE';
   for(let i=0;i<ordered.length;i++){
    const candidate=ordered[i];
    try{
     const response=await fetch(apiBase+'/api/premium-guides/package-access',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+candidate.token},body:JSON.stringify({guideId})});
     let result:any={};try{result=await response.json();}catch{}
     if(response.ok&&result.success){
      if(live){
       setAccess(result);
       setDiagnostic('TOKEN_FOUND: YES · CANDIDATES: '+candidates.length+' · MATCHING_GUIDE_ID: '+(summaries[i]?.idMatch===true?'YES':'UNKNOWN')+' · TOKEN_EXPIRED: NO · WRITTEN_CLAIM: '+(summaries[i]?.hasEntitlements?'YES':'NO')+' · SERVER: ACCESS_GRANTED');
      }
      return;
     }
     lastFailure=diagnosticFor(response.status,String(result.error||''));
    }catch{lastFailure='NETWORK_OR_CORS_ERROR';}
   }
   if(live){
    setAccess(null);
    const hasMatching=matchingCandidates.length>0;
    const anyExpired=summaries.some(x=>x.expired===true);
    setDiagnostic('TOKEN_FOUND: YES · CANDIDATES: '+candidates.length+' · CATALOGUE: '+catalogueStatus+' · GUIDE_ID_MATCH: '+(hasMatching?'YES':expectedId?'NO':'UNKNOWN')+' · EXPIRED_CANDIDATE: '+(anyExpired?'YES':'NO_OR_UNKNOWN')+' · SERVER: '+lastFailure);
    setError(hi?'खरीदारी का token मिला, लेकिन सर्वर ने एक्सेस स्वीकार नहीं किया। नीचे सुरक्षित जाँच का परिणाम देखें।':'A saved purchase token was found, but the server did not grant access. See the safe diagnostic below.');
   }
  })().catch(()=>{
   if(live){setAccess(null);setDiagnostic('DIAGNOSTIC_UNEXPECTED_ERROR');setError(hi?'एक अप्रत्याशित जाँच त्रुटि हुई।':'An unexpected diagnostic error occurred.');}
  }).finally(()=>{if(live)setBusy(false);});
  return()=>{live=false;};
 },[guideId,hi,apiBase]);
 const buy=()=>window.dispatchEvent(new CustomEvent('premium-guides:buy-written-audio',{detail:{guideId}}));
 const card={background:'#fff',border:'1px solid #e7dfd1',borderRadius:18,padding:22,boxShadow:'0 12px 32px #12243a0a'};
 if(busy)return <main style={{minHeight:'70vh',display:'grid',placeItems:'center',padding:24,color:'#536171'}}>{hi?'खरीद एक्सेस जाँचा जा रहा है…':'Checking purchase access…'}</main>;
 if(!access?.success)return <main style={{minHeight:'70vh',background:'#f7f5f0',padding:'36px 18px',color:'#172638'}}>
  <div style={{maxWidth:900,margin:'0 auto'}}>
   <button onClick={onClose} style={{border:0,background:'transparent',color:'#536171',cursor:'pointer',display:'flex',gap:8,alignItems:'center'}}><ArrowLeft size={17}/>{hi?'सभी गाइड':'All guides'}</button>
   <section style={{...card,marginTop:24,padding:0,overflow:'hidden',border:'1px solid #b98a37',background:'#10151c',color:'#fff',boxShadow:'0 24px 70px #10151c25'}}>
    <div style={{padding:'22px 24px',background:'linear-gradient(112deg,#171b22 0%,#3a1718 58%,#8c4a19 100%)',borderBottom:'1px solid #b98a374d'}}>
     <div style={{display:'flex',alignItems:'center',gap:12}}>{brandDp&&<img src={brandDp} alt="" style={{width:42,height:42,objectFit:'contain',borderRadius:10}}/>}<span style={{fontSize:11,letterSpacing:2,color:'#f2c76d',fontWeight:900}}>TANSHU ONLINE · PREMIUM GUIDES</span><span style={{marginLeft:'auto',fontSize:10,fontWeight:900,letterSpacing:1,color:'#171b22',background:'#f1c65e',padding:'6px 9px',borderRadius:99}}>{hi?'लिखित गाइड':'WRITTEN GUIDE'}</span></div>
     <h1 style={{fontSize:'clamp(27px,5vw,42px)',lineHeight:1.15,margin:'22px 0 9px',color:'#fff'}}>{title}</h1>
     <p style={{color:'#f0e4d2',lineHeight:1.8,margin:0}}>{hi?'भुगतान सत्यापित होते ही पूरी लिखित गाइड का एक्सेस मिलेगा। ऑडियो अभी उपलब्ध नहीं है; भविष्य में मौजूदा खरीदारों को बिना अतिरिक्त शुल्क दिया जा सकता है।':'The complete written guide unlocks after payment verification. Audio is not available yet and may be added later at no extra charge for existing buyers.'}</p>
    </div>
    <div style={{padding:'22px 24px'}}>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,marginBottom:18}}>
      <div style={{padding:15,borderRadius:13,border:'1px solid #b98a3766',background:'linear-gradient(145deg,#38251c,#171b20)'}}><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}><small style={{display:'block',color:'#d7b66d',fontWeight:800,letterSpacing:1}}>{hi?'अभी उपलब्ध':'AVAILABLE NOW'}</small><span style={{padding:'4px 7px',borderRadius:99,background:'#4b2b20',color:'#ffd47b',fontSize:10,fontWeight:900}}>38% OFF</span></div><div style={{display:'flex',alignItems:'baseline',gap:9,margin:'5px 0'}}><strong style={{fontSize:30,color:'#ffe09a'}}>₹49</strong><s style={{fontSize:15,color:'#aeb8c2'}}>₹79</s></div><b style={{color:'#fff',fontSize:13}}>{hi?'पूरी लिखित गाइड':'Complete Written Guide'}</b><p style={{fontSize:11,color:'#c5cbd1',lineHeight:1.7,marginBottom:0}}>{hi?'पूरी गाइड, केस के अनुसार निर्देश और दस्तावेज़ चेकलिस्ट। ऑडियो अभी उपलब्ध नहीं है; भविष्य में जोड़ा जा सकता है।':'Complete guide, case-based steps and document checklist. Audio is not available yet and may be added in the future.'}</p></div>
      <div style={{padding:15,borderRadius:13,border:'1px solid #ffffff20',background:'#1a2028'}}><small style={{display:'block',color:'#e5bd6b',fontWeight:800,letterSpacing:1}}>{hi?'भविष्य का वीडियो कोर्स':'FUTURE VIDEO COURSE'}</small><strong style={{display:'block',fontSize:16,color:'#fff',margin:'8px 0'}}>{hi?'कीमत बाद में घोषित होगी':'Price to be announced'}</strong><b style={{color:'#fff',fontSize:13}}>{hi?'Complete Video Course':'Complete Video Course'}</b><p style={{fontSize:11,color:'#c5cbd1',lineHeight:1.7,marginBottom:0}}>{hi?'वीडियो अभी प्रकाशित नहीं है। इसकी कीमत की घोषणा बाद में की जाएगी।':'The video has not been published yet. Its price will be announced later.'}</p><span style={{display:'inline-block',marginTop:9,padding:'5px 9px',borderRadius:99,background:'#3a2524',color:'#ffcf83',fontSize:10,fontWeight:900}}>COMING SOON · LOCKED</span></div>
     </div>
     <div style={{padding:'16px',borderRadius:13,background:'linear-gradient(125deg,#28191b 0%,#35251d 52%,#171d25 100%)',border:'1px solid #c99a4d88',marginBottom:18,boxShadow:'inset 0 1px #ffffff0d'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><b style={{color:'#f4d17f',fontSize:12,letterSpacing:.6}}>{hi?'पूरा पैकेज · भविष्य का ऑफर':'COMPLETE PACKAGE · FUTURE OFFER'}</b></div>
      <div style={{marginTop:12,color:'#f4d17f',fontSize:13,fontWeight:800}}>{hi?'वीडियो प्रकाशित होने तक बंद':'Locked until the video is published'}</div>
      
      
      
      <p style={{fontSize:11,color:'#d2c8b9',lineHeight:1.65,margin:'11px 0 0'}}>{hi?'वीडियो प्रकाशित होने और कीमत की पुष्टि होने तक कोई वीडियो या बंडल खरीद उपलब्ध नहीं है। अभी केवल ₹49 की लिखित गाइड खरीदी जा सकती है।':'Video and bundle purchases will remain unavailable until lessons are published and pricing is confirmed. Only the ₹49 Written Guide can be purchased now.'}</p>
     </div>
     {error&&<p role="alert" style={{color:'#ffb2a8',background:'#4a2020',padding:11,borderRadius:9}}>{error}</p>}<details style={{margin:'12px 0',padding:'10px 12px',border:'1px solid #d6b36b66',borderRadius:9,background:'#211d19',color:'#f3d79b'}}><summary style={{cursor:'pointer',fontSize:11,fontWeight:800}}>{hi?'सुरक्षित तकनीकी जाँच':'Safe access diagnostic'}</summary><code style={{display:'block',marginTop:8,fontSize:11,whiteSpace:'normal',overflowWrap:'anywhere'}}>{diagnostic||'DIAGNOSTIC_NOT_AVAILABLE'}</code><small style={{display:'block',marginTop:6,color:'#d7c9ae',lineHeight:1.5}}>{hi?'इसमें token, मोबाइल, Order ID या निजी जानकारी नहीं दिखाई जाती।':'No token, mobile number, Order ID or personal information is shown.'}</small></details>
     <button onClick={buy} style={{width:'100%',border:'1px solid #f6d477',borderRadius:12,padding:'15px 20px',background:'linear-gradient(100deg,#a92d24 0%,#d18a22 58%,#f1c75e 100%)',color:'#17191d',fontWeight:950,fontSize:15,letterSpacing:.3,cursor:'pointer',boxShadow:'0 10px 28px #b46c2b40'}}>{hi?'अभी ₹49 में खरीदें · BUY NOW':'BUY NOW · PAY ₹49'}</button>
     <p style={{fontSize:11,color:'#c3cbd3',lineHeight:1.7,margin:'13px 0 0',textAlign:'center'}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:5,color:'#e9c56e'}}/>{hi?'Cashfree सुरक्षित भुगतान · Gmail sign-in नहीं · भुगतान की server-side पुष्टि के बाद ही एक्सेस':'Secure Cashfree checkout · No Gmail sign-in · Access only after server-side payment verification'}</p>
    </div>
   </section>
  </div>
 </main>;
 if(guideId==='aadhaar-dob')return <AadhaarDobGuide language={language} brandDp={brandDp} thumbnailUrl={thumbnailUrl} onLanguageChange={onLanguageChange} onClose={onClose}/>;
 return <main style={{background:'#f7f5f0',minHeight:'100vh',padding:'22px 16px 60px',color:'#172638'}}>
  <div style={{maxWidth:1050,margin:'0 auto'}}>
   <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',marginBottom:18}}>
    <button onClick={onClose} style={{border:0,background:'transparent',color:'#536171',cursor:'pointer',display:'flex',gap:8,alignItems:'center'}}><ArrowLeft size={17}/>{hi?'सभी गाइड':'All guides'}</button>
    <button onClick={onLanguageChange} style={{border:'1px solid #ddd2bf',background:'#fff',borderRadius:9,padding:'8px 12px',cursor:'pointer'}}>{hi?'English':'हिंदी'}</button>
   </div>
   <header style={{...card,background:'#101f32',color:'#fff',border:0,marginBottom:16}}>
    <div style={{display:'flex',alignItems:'center',gap:10,color:'#e3bc72',fontSize:11,fontWeight:800,letterSpacing:2}}>{brandDp&&<img src={brandDp} alt="" style={{width:34,height:34,objectFit:'contain'}}/>} TANSHU ONLINE · PREMIUM GUIDES</div>
    <h1 style={{fontSize:'clamp(26px,4vw,40px)',margin:'18px 0 8px'}}>{title}</h1>
    <p style={{color:'#d3dce5',lineHeight:1.7,margin:0}}>{hi?'यह विस्तृत गाइड UIDAI के आधिकारिक स्रोतों पर आधारित है। आवेदन से पहले अपने केस के लिए नवीनतम निर्देश की पुष्टि करें।':'This detailed guide is based on official UIDAI sources. Confirm the latest instructions for your specific case before applying.'}</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:18}}><span style={{background:'#ffffff18',padding:'7px 10px',borderRadius:99}}><ShieldCheck size={14} style={{verticalAlign:'middle',marginRight:5}}/>{hi?'Verified purchase':'Verified purchase'}</span><span style={{background:'#ffffff18',padding:'7px 10px',borderRadius:99}}><BookOpen size={14} style={{verticalAlign:'middle',marginRight:5}}/>{hi?'लिखित गाइड':'Written guide'}</span></div>
   </header>
   {audio?.sourceUrl&&<section style={{...card,marginBottom:16,display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}><Headphones color={accent}/><strong>{hi?'गाइड ऑडियो':'Guide audio'}</strong><audio controls preload="none" src={audio.sourceUrl} style={{width:'min(480px,100%)'}}/></section>}
   {data.birthRegistrationDirectory&&<section style={{...card,marginBottom:16}}>
    <h2 style={{marginTop:0}}>{hi?'जन्म का राज्य / केंद्रशासित प्रदेश चुनें':'Select State / Union Territory of birth'}</h2>
    <p style={{color:'#687582'}}>{hi?'जन्म जहाँ हुआ था वही स्थान चुनें—वर्तमान पता नहीं।':'Select where the birth actually occurred, not your current address.'}</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:10}}>
     <select value={region} onChange={e=>setRegion(e.target.value)} style={{padding:12,border:'1px solid #d8dfe3',borderRadius:9}}><option value="">{hi?'राज्य चुनें':'Select State / UT'}</option>{data.birthRegistrationDirectory.map((r:any)=><option key={r.name} value={r.name}>{r.name}</option>)}</select>
     <input value={district} onChange={e=>setDistrict(e.target.value)} placeholder={hi?'जिला / शहर / जन्म-स्थान':'District / city / place of birth'} style={{padding:12,border:'1px solid #d8dfe3',borderRadius:9}}/>
    </div>
    {region&&(()=>{const r=data.birthRegistrationDirectory.find((x:any)=>x.name===region);return r?<div style={{marginTop:14,padding:14,background:'#faf7f0',borderRadius:12}}><b>{r.name}</b><p>{r.note}</p><a href={r.portal} target="_blank" rel="noreferrer" style={{color:'#a8792f',fontWeight:700}}>{r.portalLabel} ↗</a>{r.forms&&<p><a href={r.forms} target="_blank" rel="noreferrer">{r.formsLabel} ↗</a></p>}{(r.extraForms||[]).map((f:any)=><p key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.label} ↗</a></p>)}</div>:null;})()}
   </section>}
   {cases.length>0&&<section style={{...card,marginBottom:16}}>
    <h2 style={{marginTop:0}}>{hi?'1. अपनी सही स्थिति चुनें':'1. Choose the situation that matches your case'}</h2>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:10}}>{cases.map((item:any,i:number)=><button key={i} onClick={()=>setSelected(i)} style={{textAlign:'left',padding:14,borderRadius:12,border:selected===i?'2px solid #c99a4d':'1px solid #e4e8eb',background:selected===i?'#fbf4e7':'#fff',cursor:'pointer'}}><b>{String(i+1).padStart(2,'0')} · {pick(item.title,hi)}</b><p style={{margin:'7px 0 0',color:'#687582',lineHeight:1.55}}>{pick(item.intro,hi)}</p></button>)}</div>
   </section>}
   {current&&<section style={{...card,marginBottom:16}}>
    <h2 style={{marginTop:0}}>{pick(current.title,hi)}</h2><p style={{lineHeight:1.75}}>{pick(current.intro,hi)}</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:12}}>
     {routeKeys.map((key,i)=><article key={key} style={{background:'#faf8f3',borderRadius:12,padding:15}}><h3 style={{fontSize:16,marginTop:0}}>{pick(routeTitles[i],hi)}</h3><ul style={{paddingLeft:19,lineHeight:1.7}}>{(current[key]||[]).map((point:any,j:number)=><li key={j} style={{marginBottom:8}}>{pick(point,hi)}</li>)}</ul></article>)}
    </div>
    <h3>{hi?'इस केस में जरूरी/शर्त वाले दस्तावेज़':'Required / conditional documents'}</h3><ul style={{paddingLeft:20,lineHeight:1.75}}>{(current.docs||[]).map((doc:any,i:number)=><li key={i}>{pick(doc,hi)}</li>)}</ul>
    <p style={{background:'#fff6e6',padding:14,borderRadius:10,lineHeight:1.7}}>{pick(current.note,hi)}</p>
    {current.sample&&<p><b>{hi?'काल्पनिक उदाहरण':'Illustrative example'}:</b> {current.sample.join(' → ')}</p>}
   </section>}
   {data.caseExamples&&<section style={{...card,marginBottom:16}}><h2>{hi?'नाम के उदाहरण':'Name examples'}</h2>{data.caseExamples.map((group:any[],i:number)=><div key={i} style={{marginBottom:14}}>{group.map((item:any,j:number)=><p key={j}><b>{item.old} → {item.next}</b> — {item.detail}</p>)}</div>)}</section>}
   {data.caseOfficialLinks&&<section style={{...card,marginBottom:16}}><h2>{hi?'चुने हुए केस के आधिकारिक लिंक':'Official links for this case'}</h2><LinkList items={Array.isArray(data.caseOfficialLinks[0])?data.caseOfficialLinks[selected]||[]:data.caseOfficialLinks} hi={hi}/></section>}
   {data.mediaPlan&&<section style={{...card,marginBottom:16}}><h2>{hi?'इस केस के उदाहरण / मीडिया प्लान':'Case examples and media plan'}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:10}}>{(Array.isArray(data.mediaPlan[0])?data.mediaPlan[selected]||[]:data.mediaPlan).map((item:any,i:number)=><article key={item.key||i} style={{background:'#faf8f3',padding:13,borderRadius:10}}><b>{pick(item.title,hi)}</b><p>{pick(item.brief,hi)}</p><small style={{color:'#7b8791'}}>{item.key}</small></article>)}</div></section>}
   {Array.isArray(data.staticCopy)&&data.staticCopy.length>0&&<section style={{...card,marginBottom:16}}><details><summary style={{cursor:'pointer',fontWeight:800}}>{hi?'पूरी गाइड के अतिरिक्त विस्तृत निर्देश':'Additional detailed guidance from the complete guide'}</summary><div style={{display:'grid',gap:10,marginTop:16,lineHeight:1.75}}>{data.staticCopy.map((pair:any[],i:number)=><p key={i} style={{margin:0}}>{pick(pair,hi)}</p>)}</div></details></section>}
   <section style={{...card,marginBottom:16}}><h2>{hi?'आधिकारिक स्रोत और लिंक':'Official sources and links'}</h2><LinkList items={links} hi={hi}/></section>
   <section style={{...card,background:'#f3ead9'}}><b>{hi?'महत्वपूर्ण सूचना':'Important notice'}</b><p style={{lineHeight:1.7,marginBottom:0}}>{hi?'यह स्वतंत्र शैक्षिक जानकारी है। अंतिम दस्तावेज़, प्रक्रिया और निर्णय संबंधित सरकारी प्राधिकरण के हैं। आवेदन स्वीकृति की गारंटी नहीं है।':'This is independent educational information. Final document requirements, procedures and decisions belong to the relevant authority. Approval is not guaranteed.'}</p></section>
  </div>
 </main>;
}
