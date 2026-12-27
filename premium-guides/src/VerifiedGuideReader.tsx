import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, Headphones, LockKeyhole, ShieldCheck } from 'lucide-react';

type Props={guideId:string;language:'hi'|'en';brandDp?:string|null;thumbnailUrl?:string|null;onLanguageChange:()=>void;onClose:()=>void};
const env=(import.meta as any).env||{};
const host=typeof window!=='undefined'?window.location.hostname:'';
const mainSite=host==='tanshu-online.pages.dev'||host.endsWith('.tanshu-online.pages.dev')||host==='tanshuonline.com'||host==='www.tanshuonline.com';
const previewSite=host==='tanshu-premium-guides.pages.dev'||host.endsWith('.tanshu-premium-guides.pages.dev');
const apiBase=(mainSite||previewSite)?(typeof window!=='undefined'?window.location.origin:''):(env.VITE_PREMIUM_GUIDES_API_BASE||'');
const accessKey=(id:string)=>'pg_package_access_'+id;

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
export default function VerifiedGuideReader({guideId,language,brandDp,thumbnailUrl,onLanguageChange,onClose}:Props){
 const hi=language==='hi';
 const [access,setAccess]=useState<any>(null);
 const [busy,setBusy]=useState(true);
 const [error,setError]=useState('');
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
   setBusy(true);setError('');
   const token=localStorage.getItem(accessKey(guideId))||'';
   if(!token){if(live){setAccess(null);setBusy(false);}return;}
   try{
    if(!apiBase)throw new Error(hi?'Preview API अभी configure नहीं है।':'Preview API is not configured yet.');
    const response=await fetch(apiBase+'/api/premium-guides/package-access',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({guideId})});
    const result=await response.json();
    if(!response.ok||!result.success)throw new Error(result.error||'Purchased access could not be loaded.');
    if(live)setAccess(result);
   }catch(e){if(live){setAccess(null);setError(e instanceof Error?e.message:'Unable to load purchased guide.');}}
   finally{if(live)setBusy(false);}
  })();
  return()=>{live=false;};
 },[guideId,hi]);
 const buy=()=>window.dispatchEvent(new CustomEvent('premium-guides:buy-written-audio',{detail:{guideId}}));
 const card={background:'#fff',border:'1px solid #e7dfd1',borderRadius:18,padding:22,boxShadow:'0 12px 32px #12243a0a'};
 if(busy)return <main style={{minHeight:'70vh',display:'grid',placeItems:'center',padding:24,color:'#536171'}}>{hi?'खरीद एक्सेस जाँचा जा रहा है…':'Checking purchase access…'}</main>;
 if(!access?.success)return <main style={{minHeight:'70vh',background:'#f7f5f0',padding:'36px 18px',color:'#172638'}}>
  <div style={{maxWidth:900,margin:'0 auto'}}>
   <button onClick={onClose} style={{border:0,background:'transparent',color:'#536171',cursor:'pointer',display:'flex',gap:8,alignItems:'center'}}><ArrowLeft size={17}/>{hi?'सभी गाइड':'All guides'}</button>
   <section style={{...card,marginTop:24,background:'linear-gradient(135deg,#fff 0%,#f5eddf 100%)'}}>
    <div style={{display:'flex',alignItems:'center',gap:12}}>{brandDp&&<img src={brandDp} alt="" style={{width:42,height:42,objectFit:'contain',borderRadius:10}}/>}<span style={{fontSize:11,letterSpacing:2,color:'#9a743b',fontWeight:800}}>TANSHU ONLINE · PREMIUM GUIDE</span></div>
    <h1 style={{fontSize:'clamp(28px,5vw,42px)',margin:'22px 0 10px'}}>{title}</h1>
    <p style={{color:'#596777',lineHeight:1.8}}>{hi?'पूरी लिखित गाइड और सुनने योग्य ऑडियो verified payment के बाद खुलेंगे। वीडियो अभी Coming Soon है।':'The complete written guide and listenable audio unlock after verified payment. Video remains Coming Soon.'}</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:10,margin:'20px 0'}}><span style={{padding:'8px 12px',borderRadius:99,background:'#f4e8d2',fontWeight:750}}>Written + Audio · ₹49</span><span style={{padding:'8px 12px',borderRadius:99,background:'#eef0f2',color:'#687582'}}>Video · Coming Soon</span></div>
    {error&&<p role="alert" style={{color:'#a13b2f'}}>{error}</p>}
    <button onClick={buy} style={{border:0,borderRadius:10,padding:'13px 20px',background:'#d6a84f',color:'#172638',fontWeight:800,cursor:'pointer'}}>{hi?'₹49 में Written + Audio खरीदें':'Get Written + Audio for ₹49'}</button>
    <p style={{fontSize:12,color:'#71808a',marginTop:14}}><LockKeyhole size={13} style={{verticalAlign:'middle',marginRight:5}}/>{hi?'Cashfree भुगतान server पर verify होने के बाद ही access मिलेगा।':'Access is granted only after server-side Cashfree verification.'}</p>
   </section>
  </div>
 </main>;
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
