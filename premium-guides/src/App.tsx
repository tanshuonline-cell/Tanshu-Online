import { useEffect, useMemo, useRef, useState } from 'react';
import VerifiedGuideReader from './VerifiedGuideReader';
import GenericGuideDetail from './GenericGuideDetail';
import PremiumGuidesShelf from './PremiumGuidesShelf';
import { guides } from './guideCatalog';
import {
  ArrowRight, BookOpenCheck, CheckCircle2, Clock3, FileCheck2,
  Headphones, Languages, LockKeyhole, MapPin, Menu, Mic, Search, ShieldCheck,
  Sparkles, Volume2, X,
} from 'lucide-react';

type SpeechResult={transcript:string};
type SpeechEvent={results:ArrayLike<ArrayLike<SpeechResult>>};
type SpeechRecognizer={lang:string;interimResults:boolean;maxAlternatives:number;onstart:(()=>void)|null;onresult:((event:SpeechEvent)=>void)|null;onend:(()=>void)|null;onerror:((event?:unknown)=>void)|null;start:()=>void;stop:()=>void};



type GuideVideoMeta = { status?: 'coming-soon' | 'available'; thumbnail_url?: string | null; price?: number; original_price?: number; discount_percent?: number; lesson_count?: number };
const guideApiEnv = (import.meta as any).env || {};
const guideHost = typeof window !== 'undefined' ? window.location.hostname : '';
const guideOrigin = typeof window !== 'undefined' ? window.location.origin : '';
const requestedMediaApiBase = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('mediaApiBase') || '' : '';
const safeMediaApiBase = (() => {
  try {
    const url = new URL(requestedMediaApiBase);
    return url.protocol === 'https:' && (url.hostname === 'tanshu-online.pages.dev' || url.hostname.endsWith('.tanshu-online.pages.dev') || url.hostname === 'tanshuonline.com' || url.hostname === 'www.tanshuonline.com') ? url.origin : '';
  } catch { return ''; }
})();
const isMainTanshuSite = guideHost === 'tanshu-online.pages.dev' || guideHost.endsWith('.tanshu-online.pages.dev') || guideHost === 'tanshuonline.com' || guideHost === 'www.tanshuonline.com';
const isPremiumGuidesPreview = guideHost !== 'tanshu-premium-guides.pages.dev' && guideHost.endsWith('.tanshu-premium-guides.pages.dev');
// Preview must use an explicitly supplied matching Preview API; never silently read Production data.
const defaultGuideApiBase = isPremiumGuidesPreview ? '' : (guideApiEnv.VITE_PREMIUM_GUIDES_API_BASE || 'https://tanshu-online.pages.dev');
const guideApiBase = safeMediaApiBase || (isMainTanshuSite ? guideOrigin : defaultGuideApiBase);

const ALL_STATES = 'सभी राज्य';


const categoryOptions = [
  ['सभी गाइड','सभी गाइड','All guides'],['Aadhaar','आधार','Aadhaar'],['Certificates','प्रमाण-पत्र','Certificates'],['PAN','पैन','PAN'],['Voter ID','वोटर ID','Voter ID'],['Passport','पासपोर्ट','Passport'],['Ration','राशन कार्ड','Ration'],['Pension','पेंशन','Pension'],['Schemes','सरकारी योजनाएँ','Government schemes'],['Land','जमीन','Land'],['Transport','वाहन','Transport'],['Education','शिक्षा','Education'],['Complaints','शिकायत','Complaints'],['Utilities','नागरिक सुविधाएँ','Utilities'],['Digital Help','ऑनलाइन फॉर्म','Online forms'],
] as const;
const stateOptions = [ALL_STATES,'बिहार','उत्तर प्रदेश','झारखंड','ओडिशा','मध्य प्रदेश','राजस्थान','अन्य राज्य'];
const stateMap: Record<string,string> = {'बिहार':'Bihar','उत्तर प्रदेश':'Uttar Pradesh','झारखंड':'Jharkhand','ओडिशा':'Odisha','मध्य प्रदेश':'Madhya Pradesh','राजस्थान':'Rajasthan','अन्य राज्य':'Other'};
const stateEnglish: Record<string,string> = {'सभी राज्य':'All states','बिहार':'Bihar','उत्तर प्रदेश':'Uttar Pradesh','झारखंड':'Jharkhand','ओडिशा':'Odisha','मध्य प्रदेश':'Madhya Pradesh','राजस्थान':'Rajasthan','अन्य राज्य':'Other states'};

const searchAliases: Record<string,string[]> = {
  'आधार':['aadhaar','aadhar'], 'आधारकार्ड':['aadhaar','aadhar'], 'नेम':['name'], 'नाम':['name'], 'करेक्शन':['correction','update','सुधार'], 'सुधार':['correction','update'], 'डीओबी':['dob','date','birth'], 'डॉब':['dob','date','birth'], 'जन्मतिथि':['dob','date','birth'], 'जन्मदिनांक':['dob','date','birth'], 'चेंज':['change','update','सुधार'], 'अपडेट':['update','change'], 'पता':['address'], 'मोबाइल':['mobile'], 'प्रमाणपत्र':['certificate','proof'], 'प्रमाण':['certificate','proof'], 'पत्र':['certificate'], 'जाति':['caste'], 'कास्ट':['caste'], 'बिहार':['bihar'], 'झारखंड':['jharkhand'], 'उत्तरप्रदेश':['uttar pradesh','up'], 'यूपी':['uttar pradesh','up'], 'ओडिशा':['odisha'], 'मध्यप्रदेश':['madhya pradesh'], 'राजस्थान':['rajasthan'], 'पैन':['pan'], 'वोटर':['voter'], 'राशन':['ration'], 'पेंशन':['pension'], 'जमीन':['land'], 'शिकायत':['complaint','grievance'], 'ओटीपी':['otp'], 'खाता':['khata'], 'खेसरा':['khesra'], 'कार्ड':['card','aadhaar','ration'], 'change':['change','update','correction'], 'correction':['correction','सुधार'],
};
function normalizeSearchText(value:string):string {
  return value.toLocaleLowerCase('hi-IN').normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g,'')
    .replace(/[़]/g,'')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ')
    .trim();
}
function expandSearchTerm(term:string):string[] {
  const clean=normalizeSearchText(term).replace(/\s+/g,'');
  return [clean,...(searchAliases[clean]??[])].map(normalizeSearchText).filter(Boolean);
}
function editDistanceWithin(a:string,b:string,limit:number):boolean {
  const left=Array.from(a),right=Array.from(b);
  if(Math.abs(left.length-right.length)>limit)return false;
  let previous=Array.from({length:right.length+1},(_,i)=>i);
  for(let i=1;i<=left.length;i++){
    const current=[i];let rowMin=i;
    for(let j=1;j<=right.length;j++){
      const cost=left[i-1]===right[j-1]?0:1;
      const value=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+cost);
      current[j]=value;rowMin=Math.min(rowMin,value);
    }
    if(rowMin>limit)return false;
    previous=current;
  }
  return previous[right.length]<=limit;
}
function searchTokenMatches(queryToken:string,candidate:string):boolean {
  if(!queryToken||!candidate)return false;
  if(candidate===queryToken||candidate.includes(queryToken)||queryToken.startsWith(candidate))return true;
  const length=Array.from(queryToken).length;
  const limit=length>=8?2:length>=4?1:0;
  return limit>0&&editDistanceWithin(queryToken,candidate,limit);
}


function App() {
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('सभी गाइड');
  const [state,setState]=useState(ALL_STATES);
  const [mobileMenu,setMobileMenu]=useState(false);
  const [language,setLanguage]=useState<'hi'|'en'>('hi');
  const [videoCatalog,setVideoCatalog]=useState<Record<string,GuideVideoMeta>>({});
  const [guideThumbnails,setGuideThumbnails]=useState<Record<string,string>>({});
  const [brandDp,setBrandDp]=useState<string|null>(null);
  const [mediaPreviewMode,setMediaPreviewMode]=useState(false);
  const [videoOfferGuideId,setVideoOfferGuideId]=useState<string|null>(null);
  const videoOfferGuide=videoOfferGuideId?guides.find(item=>item.id===videoOfferGuideId)||null:null;
  const videoOfferMeta=videoOfferGuide?videoCatalog[videoOfferGuide.id]:undefined;
  const videoOfferPrice=typeof videoOfferMeta?.price==='number'&&videoOfferMeta.price>0?videoOfferMeta.price:null;
  const videoOfferGst=videoOfferPrice===null?null:Math.round(videoOfferPrice*0.18*100)/100;
  const videoOfferTotal=videoOfferPrice===null?null:Math.round((videoOfferPrice+Number(videoOfferGst))*100)/100;
  // Keep the directory page fixed while the purchase-details dialog is open.
  useEffect(()=>{
    if(!videoOfferGuideId)return;
    const scrollY=window.scrollY;
    const body=document.body;
    const html=document.documentElement;
    const previous={
      bodyPosition:body.style.position,
      bodyTop:body.style.top,
      bodyLeft:body.style.left,
      bodyRight:body.style.right,
      bodyWidth:body.style.width,
      bodyOverflow:body.style.overflow,
      htmlOverflow:html.style.overflow,
    };
    body.style.position='fixed';
    body.style.top=`-${scrollY}px`;
    body.style.left='0';
    body.style.right='0';
    body.style.width='100%';
    body.style.overflow='hidden';
    html.style.overflow='hidden';
    return()=>{
      body.style.position=previous.bodyPosition;
      body.style.top=previous.bodyTop;
      body.style.left=previous.bodyLeft;
      body.style.right=previous.bodyRight;
      body.style.width=previous.bodyWidth;
      body.style.overflow=previous.bodyOverflow;
      html.style.overflow=previous.htmlOverflow;
      window.scrollTo(0,scrollY);
    };
  },[videoOfferGuideId]);
  useEffect(()=>{
    let live=true;
    const params=new URLSearchParams(window.location.search);
    const previewToken=params.get('previewToken')||'';
    const previewQuery=params.get('mediaPreview')==='1'&&previewToken
      ? '?preview=1&previewToken='+encodeURIComponent(previewToken)
      : '';
    fetch(guideApiBase+'/api/premium-guides'+previewQuery,{cache:'no-store'})
      .then(r=>r.json())
      .then(data=>{
        if(!live||!data.success||!Array.isArray(data.guides))return;
        const next:Record<string,GuideVideoMeta>={};
        for(const item of data.guides){
          const match=guides.find(g=>g.id===String(item.id)||g.id===String(item.slug)||g.title.trim().toLowerCase()===String(item.title||'').trim().toLowerCase());
          if(match&&item.video)next[match.id]=item.video;
        }
        const thumbs:Record<string,string>={};
        if(data.guide_thumbnails&&typeof data.guide_thumbnails==='object'){
          for(const [key,value] of Object.entries(data.guide_thumbnails))if(typeof value==='string'&&value.startsWith('https://'))thumbs[key]=value;
        }
        setVideoCatalog(next);
        setGuideThumbnails(thumbs);
        setBrandDp(typeof data.brand_dp==='string'&&data.brand_dp.startsWith('https://')?data.brand_dp:null);
        setMediaPreviewMode(Boolean(data.previewMode));
      })
      .catch(()=>{});
    return()=>{live=false;};
  },[]);
  const [selectedGuide,setSelectedGuide]=useState<string|null>(() => {const match=window.location.hash.match(/^#guide\/([a-z0-9-]+)$/);return match&&guides.some(g=>g.id===match[1])?match[1]:null;});
  useEffect(()=>{
    const syncGuideRoute=()=>{const match=window.location.hash.match(/^#guide\/([a-z0-9-]+)$/);setSelectedGuide(match&&guides.some(g=>g.id===match[1])?match[1]:null);};
    window.addEventListener('hashchange',syncGuideRoute);
    window.addEventListener('popstate',syncGuideRoute);
    return ()=>{
      window.removeEventListener('hashchange',syncGuideRoute);
      window.removeEventListener('popstate',syncGuideRoute);
    };
  },[]);
  const [listening,setListening]=useState(false);
  const [voiceStatus,setVoiceStatus]=useState<'idle'|'listening'|'processing'>('idle');
  const recognitionRef=useRef<SpeechRecognizer|null>(null);
  const filtered=useMemo(()=>{
    const normalizedQuery=normalizeSearchText(query);
    const stopWords=new Set(['में','का','की','के','से','और','को','पर','है','हैं','the','and','for','in','on','of','to']);
    const terms=normalizedQuery.split(/\s+/).filter(term=>term.length>1&&!stopWords.has(term));
    const selectedState=stateMap[state];
    return guides.filter(g=>{
      const cat=category==='सभी गाइड'||g.category===category;
      const namedStates=['Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'];
      const st=state===ALL_STATES ? true : state==='अन्य राज्य' ? g.states.includes('All India')||g.states.some(s=>!namedStates.includes(s)) : g.states.includes('All India')||g.states.includes(selectedState ?? '');
      const core=normalizeSearchText([g.title,g.hindi,g.category,g.categoryHindi,...g.keywords,...g.states].join(' '));
      const coreTokens=core.split(/\s+/).filter(Boolean);
      const hay=normalizeSearchText([core,g.description,g.descriptionHindi,...g.topics].join(' '));
      const hayTokens=hay.split(/\s+/).filter(Boolean);
      const matchesTerm=(term:string,tokens:string[],fullText:string)=>{
        const aliases=expandSearchTerm(term);
        return aliases.some(alias=>fullText.includes(alias))||aliases.some(alias=>tokens.some(candidate=>searchTokenMatches(alias,candidate)));
      };
      const searchMatch=terms.length===0||(
        terms.every(term=>matchesTerm(term,coreTokens,core))||
        (terms.length===1&&matchesTerm(terms[0],hayTokens,hay))
      );
      return cat&&st&&searchMatch;
    });
  },[query,category,state]);
  useEffect(()=>{
    const nodes=Array.from(document.querySelectorAll<HTMLElement>('.home-reveal'));
    if(!('IntersectionObserver' in window)){nodes.forEach(node=>node.classList.add('is-visible'));return;}
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
    },{threshold:0.01,rootMargin:'0px 0px -24px 0px'});
    nodes.forEach(node=>observer.observe(node));
    return()=>observer.disconnect();
  },[filtered.length,category,state,language,selectedGuide]);
  const copy=language==='hi'?{
    eyebrow:'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',headline:<>सरकारी काम की<br/><em>परेशानी का सही रास्ता।</em></>,
    intro:'अपनी समस्या लिखें, विषय चुनें और सही सरकारी प्रक्रिया समझने की शुरुआत करें।',
    search:'अपनी समस्या लिखें — जैसे पेंशन नहीं आई, राशन कार्ड नाम जोड़ना...',explore:'गाइड खोजें',
    trust:'समस्या से समाधान तक — आधिकारिक स्रोतों के आधार पर।',featured:'पहली विशेष गाइड',featuredTitle:'आधार में जन्मतिथि सुधार',
    featuredDesc:'हर केस एक जैसा नहीं होता। पहली बार अपडेट, पहले से अपडेट और विशेष मामलों में प्रक्रिया अलग हो सकती है।',
    included:'हर गाइड में क्या मिलेगा',all:'समस्या के अनुसार गाइड',allDesc:'जिस काम में अटक रहे हैं, उसी से शुरुआत करें।',
    research:'आधिकारिक स्रोतों की जाँच जारी',planned:'विस्तृत गाइड तैयारी में',ready:'पूरी लिखित गाइड उपलब्ध',details:'इस गाइड में',coming:'जल्द उपलब्ध',
    noResults:'इस खोज में अभी गाइड नहीं मिली। दूसरा शब्द या राज्य चुनकर देखें।',
    disclaimer:'यह स्वतंत्र जानकारी और शैक्षिक मार्गदर्शन सेवा है। यह किसी सरकारी विभाग से संबद्ध नहीं है और किसी आवेदन की स्वीकृति की गारंटी नहीं देती। अंतिम निर्णय संबंधित सरकारी प्राधिकरण का होता है।',
    stateLabel:'राज्य चुनें',categoryLabel:'विषय चुनें',result:'मिलती-जुलती गाइड',voice:'बोलकर खोजें',voiceOn:'सुन रहा हूँ…',allState:'सभी राज्य',
  }:{
    eyebrow:'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',headline:<>Government service<br/><em>problems, made clearer.</em></>,
    intro:'Describe your issue, choose a topic and find the right official process to get started.',
    search:'Describe your issue — pension not received, ration card name...',explore:'Find guides',
    trust:'From problem to next step — guided by official sources.',featured:'Featured guide',featuredTitle:'Aadhaar date of birth correction',
    featuredDesc:'Not every case follows the same route. First updates, repeat updates and exceptional cases may have different rules.',
    included:'What every guide is designed to include',all:'Guides by problem',allDesc:'Start with the exact issue you need to solve.',
    research:'Official-source research in progress',planned:'Detailed guide in preparation',ready:'Complete written guide available',details:'Inside this guide',coming:'Coming soon',
    noResults:'No guide matches yet. Try another phrase or state.',
    disclaimer:'Independent educational information service. Not affiliated with any government department and does not guarantee application approval. Final decisions rest with the relevant authority.',
    stateLabel:'Choose state',categoryLabel:'Choose topic',result:'Matching guides',voice:'Search by voice',voiceOn:'Listening…',allState:'All states',
  };
  const scrollToGuides=()=>document.getElementById('guides')?.scrollIntoView({behavior:'smooth'});
  const startVoiceSearch=()=>{
    if(listening){recognitionRef.current?.stop();setVoiceStatus('processing');return;}
    type SpeechWindow={webkitSpeechRecognition?:new()=>SpeechRecognizer;SpeechRecognition?:new()=>SpeechRecognizer};
    const SpeechApi=window as unknown as SpeechWindow;
    const Recognition=SpeechApi.SpeechRecognition||SpeechApi.webkitSpeechRecognition;
    if(!Recognition){window.alert(language==='hi'?'इस ब्राउज़र में Voice Search उपलब्ध नहीं है। आप लिखकर खोज सकते हैं।':'Voice search is not supported in this browser. You can type your search.');return;}
    const recognition=new Recognition();recognitionRef.current=recognition;
    recognition.lang=language==='hi'?'hi-IN':'en-IN';recognition.interimResults=true;recognition.maxAlternatives=1;
    recognition.onstart=()=>{setListening(true);setVoiceStatus('listening');};
    recognition.onresult=(event)=>{const transcript=Array.from(event.results).map(result=>result[0]?.transcript??'').join(' ').trim();if(transcript)setQuery(transcript);};
    recognition.onend=()=>{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;scrollToGuides();};
    recognition.onerror=()=>{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;};
    setListening(true);setVoiceStatus('listening');
    try{recognition.start();}catch{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;}
  };
  const closeGuide = () => {
    setSelectedGuide(null);
    // Return to the directory, preserving the current search and filters.
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#guides`);
    window.requestAnimationFrame(() => {
      document.getElementById('guides')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  };
  if(selectedGuide==='aadhaar-name'||selectedGuide==='aadhaar-dob') return <><VerifiedGuideReader guideId={selectedGuide} language={language} brandDp={brandDp} thumbnailUrl={guideThumbnails[selectedGuide]||videoCatalog[selectedGuide]?.thumbnail_url||null} onLanguageChange={()=>setLanguage(language==='hi'?'en':'hi')} onClose={closeGuide} /><PremiumGuidesShelf language={language} /></>;
  if(selectedGuide){const guide=guides.find(g=>g.id===selectedGuide);if(guide)return <GenericGuideDetail guide={guide} language={language} brandDp={brandDp} thumbnailUrl={guideThumbnails[guide.id]||videoCatalog[guide.id]?.thumbnail_url||null} onLanguageChange={()=>setLanguage(language==='hi'?'en':'hi')} onClose={closeGuide} />;}
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Tanshu Online Premium Guides home"><span className="brand-mark">{brandDp?<img src={brandDp} alt="Tanshu Online DP" className="premium-brand-dp"/>:<span>T<span>.</span></span>}</span><span className="brand-copy"><strong>TANSHU <b>ONLINE</b></strong><small>PREMIUM GUIDES</small></span></a>
      <nav className={mobileMenu?'nav-links open':'nav-links'}><a href="#guides" onClick={()=>setMobileMenu(false)}>{language==='hi'?'समस्या खोजें':'Find a problem'}</a><a href="#how-it-works" onClick={()=>setMobileMenu(false)}>{language==='hi'?'कैसे मदद मिलेगी':'How it works'}</a><a href="#trust" onClick={()=>setMobileMenu(false)}>{language==='hi'?'हमारा तरीका':'Our approach'}</a><a href="#about" onClick={()=>setMobileMenu(false)}>About</a><button type="button" className="nav-restore-button" onClick={()=>{setMobileMenu(false);window.dispatchEvent(new CustomEvent('premium-guides:open-restore'));}}>{language==='hi'?'Restore':'Restore'}</button></nav>
      <div className="header-actions"><button className="language-button" onClick={()=>setLanguage(language==='hi'?'en':'hi')}><Languages size={16}/>{language==='hi'?'हिंदी':'English'}</button><button className="menu-button" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X size={21}/>:<Menu size={21}/>}</button></div>
    </header>
    <main>
      <section className="hero"><div className="hero-grid"/><div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-dot"/>{copy.eyebrow}</div><h1>{copy.headline}</h1><p className="hero-intro">{copy.intro}</p>
        <div className="hero-search"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')scrollToGuides();}} placeholder={copy.search} aria-label="Search your government service problem"/><button onClick={startVoiceSearch} className={listening?'voice-search is-listening':'voice-search'} aria-pressed={listening} aria-label={listening?(language==='hi'?'सुनना बंद करें':'Stop listening'):copy.voice} title={listening?copy.voiceOn:copy.voice}><Mic size={17}/></button>{voiceStatus!=='idle'&&<span className="voice-status" aria-live="polite">{voiceStatus==='listening'?(language==='hi'?'सुन रहा हूँ…':'Listening…'):(language==='hi'?'आवाज़ पूरी कर रहा हूँ…':'Finishing…')}</span>}<button onClick={scrollToGuides}>{copy.explore}<ArrowRight size={17}/></button></div>
        <div className="hero-proof"><ShieldCheck size={17}/><span>{copy.trust}</span></div>
      </div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="document-card"><div className="doc-top"><span className="doc-seal"><ShieldCheck size={22}/></span><span className="doc-lines"><i/><i/><i/></span><span className="doc-check"><CheckCircle2 size={23}/></span></div><div className="doc-title-line"/><div className="doc-sub-line"/><div className="doc-fields"><span/><span/><span/><span/></div><div className="doc-stamp"><FileCheck2 size={25}/><b>VERIFIED<br/>SOURCES</b></div></div><div className="floating-note note-top"><Sparkles size={15}/> Clear steps</div><div className="floating-note note-bottom"><BookOpenCheck size={16}/> Hindi + English</div></div><div className="hero-bottom"><span>01 / DESCRIBE THE ISSUE</span><span>02 / CHECK THE PROCESS</span><span>03 / TAKE THE NEXT STEP</span></div></section>
      <section className="trust-strip home-reveal" id="trust"><div><ShieldCheck/><span><b>{language==='hi'?'आधिकारिक स्रोत':'Official sources'}</b><small>{language==='hi'?'नियम और पोर्टल से पुष्टि':'Rules and portals checked'}</small></span></div><div><FileCheck2/><span><b>{language==='hi'?'दस्तावेज़ चेकलिस्ट':'Document checklists'}</b><small>{language==='hi'?'क्या लगेगा, साफ-साफ':'Know what you need'}</small></span></div><div><Volume2/><span><b>{language==='hi'?'लिखित गाइड उपलब्ध':'Written guide available'}</b><small>{language==='hi'?'ऑडियो अभी उपलब्ध नहीं':'Audio is not available yet'}</small></span></div><div><LockKeyhole/><span><b>{language==='hi'?'खरीद के बाद एक्सेस':'Access after purchase'}</b><small>{language==='hi'?'अपनी गाइड फिर खोलें':'Reopen your guide later'}</small></span></div></section>
      <section className="featured-section home-reveal"><div className="section-kicker">{copy.featured}</div><div className="featured-card"><div className="featured-copy"><span className="featured-tag"><span/>{language==='hi'?'2026 की पूरी लिखित गाइड उपलब्ध':'Complete 2026 written guide available'}</span><h2>{copy.featuredTitle}</h2><p>{copy.featuredDesc}</p><div className="featured-points"><span><CheckCircle2/>{language==='hi'?'किस स्थिति में कौन-सा नियम':'Rules by situation'}</span><span><CheckCircle2/>{language==='hi'?'दस्तावेज़ और विकल्प':'Documents and alternatives'}</span><span><CheckCircle2/>{language==='hi'?'रिजेक्शन के बाद अगले कदम':'Next steps after rejection'}</span></div><button className="text-link" onClick={scrollToGuides}>{language==='hi'?'गाइड की रूपरेखा देखें':'View guide outline'}<ArrowRight size={17}/></button></div><div className="featured-visual"><div className="feature-orb"/><div className="feature-paper"><div className="paper-emblem">T.</div><div className="paper-rule"/><div className="paper-rule short"/><div className="paper-table"><i/><i/><i/><i/></div><div className="paper-footer"><ShieldCheck size={17}/> OFFICIAL SOURCE CHECKLIST</div></div><div className="feature-caption"><Clock3 size={15}/>{language==='hi'?'हर केस की अलग जाँच':'Case-by-case guidance'}</div></div></div></section>
      <section className="included-section home-reveal" id="how-it-works"><div className="section-heading"><div><div className="section-kicker">BUILT FOR REAL-WORLD PROBLEMS</div><h2>{copy.included}</h2></div><p>{language==='hi'?'सिर्फ “यहाँ क्लिक करें” नहीं — समस्या से समाधान तक पूरी समझ।':'More than “click here” — a complete explanation from problem to next step.'}</p></div><div className="included-grid">{[
        ['01',language==='hi'?'समस्या और कारण':'Problem & causes',language==='hi'?'गलती कहाँ है और किस नियम से जुड़ी है।':'Understand what went wrong and which rule applies.'],
        ['02',language==='hi'?'दस्तावेज़ और विकल्प':'Documents & alternatives',language==='hi'?'क्या जरूरी है और वैध विकल्प क्या हैं।':'What is required and which lawful alternatives may exist.'],
        ['03',language==='hi'?'फॉर्म और आवेदन':'Forms & application',language==='hi'?'फॉर्म भरने की लाइन-दर-लाइन समझ।':'Form guidance and the correct official portal.'],
        ['04',language==='hi'?'रिजेक्शन और समाधान':'Rejection & next steps',language==='hi'?'रिजेक्शन के बाद सही अगला कदम।':'Understand rejection reasons and next steps.'],
        ['05',language==='hi'?'ऑडियो और वीडियो की स्थिति':'Audio & video availability',language==='hi'?'ऑडियो अभी उपलब्ध नहीं है; भविष्य में जोड़ा जा सकता है और मौजूदा खरीदारों को बिना अतिरिक्त शुल्क दिया जा सकता है। वीडियो अभी Coming Soon है और खरीदने के लिए उपलब्ध नहीं है।':'Audio is not available yet; it may be added later at no extra charge to existing buyers. Video is Coming Soon and is not available to purchase.'],
        ['06',language==='hi'?'अपडेट और आधिकारिक लिंक':'Updates & official links',language==='hi'?'तारीख सहित स्रोत और फॉर्म।':'Dated sources, forms and change history.'],
      ].map(([n,t,d])=><article className="included-item home-reveal" key={n}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div></article>)}</div></section>
      <section className="guides-section home-reveal" id="guides"><div className="section-heading guides-heading"><div><div className="section-kicker">FIND YOUR NEXT STEP</div><h2>{copy.all}</h2><p>{copy.allDesc}</p></div><div className="guide-count">{filtered.length.toString().padStart(2,'0')}<small>{language==='hi'?'गाइड':'GUIDES'}</small></div></div>
        <div className="problem-filters"><label><MapPin size={15}/>{copy.stateLabel}<select value={state} onChange={e=>setState(e.target.value)}>{stateOptions.map(s=><option key={s} value={s}>{language==='hi'?(s===ALL_STATES?copy.allState:s):(stateEnglish[s]??s)}</option>)}</select></label><label><Search size={15}/>{copy.categoryLabel}<select value={category} onChange={e=>setCategory(e.target.value)}>{categoryOptions.map(([v,hi,en])=><option key={v} value={v}>{language==='hi'?hi:en}</option>)}</select></label></div>
        <div className="category-row">{categoryOptions.map(([v,hi,en])=><button key={v} className={category===v?'category-chip active home-reveal':'category-chip home-reveal'} onClick={()=>setCategory(v)}>{language==='hi'?hi:en}</button>)}</div>
        <div className="results-caption"><span>{copy.result}: <b>{filtered.length}</b></span><span className="active-filter-summary">{state!==ALL_STATES&&<b>{language==='hi'?state:(stateEnglish[state]??state)}</b>}{category!=='सभी गाइड'&&<b>{categoryOptions.find(([v])=>v===category)?.[language==='hi'?1:2]??category}</b>}{query.trim()&&<b>“{query.trim()}”</b>}</span></div>
        <div className="guide-grid">{filtered.map(g=>{const video=videoCatalog[g.id];const thumbnail=guideThumbnails[g.id]||(typeof video?.thumbnail_url==='string'&&video.thumbnail_url.startsWith('https://')?video.thumbnail_url:null);const videoReady=!!video&&video.status!=='coming-soon'&&(video.lesson_count===undefined||video.lesson_count>0);return <article className="guide-card home-reveal" key={g.id}><div className="guide-card-media">{thumbnail?<img src={thumbnail} alt={language==='hi'?g.hindi:g.title} loading="lazy"/>:<div className="guide-cover-placeholder"><span className="guide-cover-badge">{g.status==='ready'?(language==='hi'?'लिखित गाइड उपलब्ध':'WRITTEN GUIDE AVAILABLE'):(language==='hi'?'जल्द उपलब्ध':'COMING SOON')}</span><strong>{language==='hi'?g.hindi:g.title}</strong><small>TANSHU ONLINE · PREMIUM GUIDES</small></div>}</div><div className="guide-card-content"><div className="guide-card-top"><span className="guide-number">{String(guides.indexOf(g)+1).padStart(2,'0')}</span><span className={g.status==='research'?'status-pill researching':'status-pill'}>{g.status==='research'?copy.research:g.status==='ready'?copy.ready:copy.planned}</span></div><div className="guide-category">{language==='hi'?g.categoryHindi:g.category}</div><h3>{language==='hi'?g.hindi:g.title}</h3><p>{language==='hi'?g.descriptionHindi:g.description}</p><div className="guide-card-price">{g.id==='aadhaar-dob'?(language==='hi'?'लिखित गाइड ₹49 · ऑडियो भविष्य में · वीडियो जल्द उपलब्ध':'Written Guide ₹49 · Audio may come later · Video coming soon'):videoReady&&typeof video?.price==='number'?(language==='hi'?'वीडियो कीमत: ':'Video price: ')+'₹'+video.price:(language==='hi'?'वीडियो की कीमत जल्द घोषित होगी':'Video price to be announced')}</div><div className="guide-card-actions"><button className="guide-buy-button" onClick={()=>setVideoOfferGuideId(g.id)}><LockKeyhole size={15}/>{language==='hi'?'वीडियो जल्द उपलब्ध':'Video Coming Soon'}</button><button className="guide-read-button" onClick={()=>{window.location.hash='guide/'+g.id;setSelectedGuide(g.id);}}><BookOpenCheck size={16}/>{language==='hi'?'गाइड पढ़ें':'Read guide'}</button></div><div className="guide-card-bottom"><span><BookOpenCheck size={15}/> Hindi + English</span><span className="coming-label">{g.status==='ready'?(language==='hi'?'लिखित गाइड उपलब्ध':'Written guide available'):copy.coming}</span></div></div></article>})}{filtered.length===0&&<div className="empty-state">{copy.noResults}</div>}</div>
      </section>
      <PremiumGuidesShelf language={language} />
      <section className="closing-cta home-reveal"><div className="cta-icon"><Headphones size={25}/></div><div><div className="section-kicker">LESS GUESSWORK. MORE CLARITY.</div><h2>{language==='hi'?'सही जानकारी से शुरुआत कीजिए।':'Start with the right information.'}</h2><p>{language==='hi'?'हर गाइड का उद्देश्य है — आपको अगला सही कदम समझाना।':'Every guide helps you understand the next right step.'}</p></div><button onClick={scrollToGuides}>{language==='hi'?'गाइड खोजें':'Find a guide'}<ArrowRight size={17}/></button></section>

      {videoOfferGuide&&<div className="pg-video-offer-backdrop" role="presentation" onClick={event=>{if(event.target===event.currentTarget)setVideoOfferGuideId(null);}}>
        <section className="pg-video-offer-modal" role="dialog" aria-modal="true" aria-labelledby="pg-video-offer-title">
          <header className="pg-video-offer-header"><div><span>TANSHU ONLINE · PREMIUM GUIDES</span><h2 id="pg-video-offer-title">{language==='hi'?'वीडियो की स्थिति':'Video Availability'}</h2></div><button type="button" aria-label="Close" onClick={()=>setVideoOfferGuideId(null)}><X size={21}/></button></header>
          <div className="pg-video-offer-body">
            <div className="pg-video-offer-course"><span className="pg-video-offer-lock"><LockKeyhole size={22}/></span><div><small>{language==='hi'?'चुनी गई गाइड':'SELECTED GUIDE'}</small><h3>{language==='hi'?videoOfferGuide.hindi:videoOfferGuide.title}</h3><span className="pg-video-offer-status">{language==='hi'?'वीडियो जल्द उपलब्ध होगा':'VIDEO COMING SOON'}</span></div></div>
            <div className="pg-video-offer-pricing">
              <div><span>{language==='hi'?'कोर्स की कीमत':'Course Price'}</span><strong>{videoOfferPrice===null?(language==='hi'?'जल्द घोषित होगी':'To be announced'):'₹'+videoOfferPrice.toLocaleString('en-IN')}</strong></div>
              {typeof videoOfferMeta?.original_price==='number'&&videoOfferMeta.original_price>0&&<div><span>{language==='hi'?'पुरानी कीमत':'Original Price'}</span><strong className="pg-video-offer-old">₹{videoOfferMeta.original_price.toLocaleString('en-IN')}</strong></div>}
              {typeof videoOfferMeta?.discount_percent==='number'&&videoOfferMeta.discount_percent>0&&<div><span>{language==='hi'?'छूट':'Discount'}</span><strong className="pg-video-offer-discount">{videoOfferMeta.discount_percent}% OFF</strong></div>}
              <div><span>GST (18%)</span><strong>{videoOfferGst===null?(language==='hi'?'कीमत तय होने पर':'After price announcement'):'₹'+videoOfferGst.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>
              <div className="pg-video-offer-total"><span>{language==='hi'?'कुल भुगतान':'Total Payable'}</span><strong>{videoOfferTotal===null?(language==='hi'?'जल्द घोषित होगा':'To be announced'):'₹'+videoOfferTotal.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>
            </div>
            <div className="pg-video-offer-facts">
              <div><Languages/><span><small>{language==='hi'?'कोर्स की भाषा':'Course Language'}</small><b>हिंदी + English</b></span></div>
              <div><Clock3/><span><small>{language==='hi'?'कोर्स की वैधता':'Course Validity'}</small><b>365 Days · 1 Year</b></span></div>
              <div><BookOpenCheck/><span><small>{language==='hi'?'एक्सेस में शामिल':'Access Includes'}</small><b>{language==='hi'?'सभी उपलब्ध कोर्स पार्ट':'All available course parts'}</b></span></div>
              <div><ShieldCheck/><span><small>{language==='hi'?'भुगतान का प्रकार':'Payment Type'}</small><b>{language==='hi'?'एकमुश्त भुगतान':'One-time Payment'}</b></span></div>
            </div>
            <div className="pg-video-offer-benefits">
              <p><CheckCircle2/>{language==='hi'?'खरीदे गए कोर्स के सभी प्रकाशित पार्ट का 365 दिनों तक एक्सेस':'Access to all published parts of the purchased course for 365 days'}</p>
              <p><CheckCircle2/>{language==='hi'?'वैधता के दौरान इसी कोर्स में जोड़े गए नए पार्ट भी शामिल':'Future parts added to this course during the validity period are included'}</p>
              <p><CheckCircle2/>{language==='hi'?'कोई मासिक सब्सक्रिप्शन नहीं':'No monthly subscription'}</p>
            </div>
            <div className="pg-video-offer-coming"><LockKeyhole size={18}/><span>{language==='hi'?'अभी कोई प्रकाशित Paid Video Lesson उपलब्ध नहीं है। वीडियो प्रकाशित और सक्रिय होने तक खरीदारी बंद रहेगी।':'No published paid video lesson is available yet. Checkout stays disabled until the video is published and activated.'}</span></div>
            <div className="pg-video-offer-next"><span>{language==='hi'?'वर्तमान स्थिति':'CURRENT STATUS'}</span><b>{language==='hi'?'अभी खरीदारी उपलब्ध नहीं है':'Checkout is currently unavailable'}</b><small>{language==='hi'?'वीडियो कोर्स तैयार और अधिकृत रूप से सक्रिय होने तक भुगतान बंद रहेगा।':'Payment will remain disabled until the video course is ready and explicitly activated.'}</small></div>
            <button className="pg-video-offer-pay" type="button" disabled><LockKeyhole size={17}/>{language==='hi'?'अभी उपलब्ध नहीं':'Not Available Yet'}</button>
          </div>
        </section>
      </div>}
    </main>
    {mediaPreviewMode&&<div className="premium-media-preview-badge" role="status">PREVIEW MODE · Draft media</div>}
     <footer className="footer" id="about"><div className="footer-brand"><span className="brand-mark">{brandDp?<img src={brandDp} alt="Tanshu Online DP" className="premium-brand-dp"/>:<span>T<span>.</span></span>}</span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></div><p>{copy.disclaimer}</p><div className="footer-bottom"><span>© {new Date().getFullYear()} Tanshu Online Premium Guides</span><span>Independent information • Official sources first</span></div></footer>
  </div>;
}
export default App;
