import { useState } from 'react';
import { ArrowLeft, BookOpen, Headphones, Play, Video, LockKeyhole, Languages, ShieldCheck } from 'lucide-react';

type GuideData = {
 id:string; title:string; hindi:string; category:string; categoryHindi:string;
 description:string; descriptionHindi:string; topics:string[]; states:string[];
};
type Props={guide:GuideData;language:'hi'|'en';brandDp?:string|null;thumbnailUrl?:string|null;onLanguageChange:()=>void;onClose:()=>void};
export default function GenericGuideDetail({guide,language,brandDp,thumbnailUrl,onLanguageChange,onClose}:Props){
 const hi=language==='hi';
 const [mode,setMode]=useState<'read'|'audio'|'video'>('video');
 const [speaking,setSpeaking]=useState(false);
 const videoThumbnail=thumbnailUrl||null;
 const summary=hi?guide.descriptionHindi:guide.description;
 const speak=()=>{
  if(!('speechSynthesis' in window))return;
  if(speaking){window.speechSynthesis.cancel();setSpeaking(false);return;}
  const utterance=new SpeechSynthesisUtterance((hi?guide.hindi:guide.title)+'. '+summary+'. '+guide.topics.join('. '));
  utterance.lang=hi?'hi-IN':'en-IN';utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);
  window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);setSpeaking(true);
 };
 return <div className="guide-reader-overlay" role="dialog" aria-modal="true">
  <div className="guide-reader">
   <div className="guide-reader-top">
    <a className="reader-brand" href="#" onClick={e=>{e.preventDefault();onClose();}}><span className="reader-brand-mark">{brandDp?<img src={brandDp} alt="Tanshu Online DP" className="premium-reader-dp"/>:<span>T<span>.</span></span>}</span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></a>
    <nav className="reader-nav-links"><a href="#guides" onClick={onClose}>{hi?'सभी गाइड':'All guides'}</a></nav>
    <div className="reader-top-actions"><button className="reader-language-button" onClick={onLanguageChange}><Languages size={15}/>{hi?'हिंदी':'English'}</button></div>
   </div>
   <div className="generic-guide-wrap">
    <button className="generic-back" onClick={onClose}><ArrowLeft size={16}/>{hi?'सभी 31 गाइड पर लौटें':'Back to all guides'}</button>
    <div className="generic-guide-heading"><span><ShieldCheck size={15}/>{hi?guide.categoryHindi:guide.category}</span><h1>{hi?guide.hindi:guide.title}</h1><p>{summary}</p></div>
    <section className="academy-video-panel" aria-label={hi?'वीडियो सीखने का सेक्शन':'Video learning section'}>
     <div className="academy-video-visual">
      {videoThumbnail?<img src={videoThumbnail} alt={hi?guide.hindi:guide.title}/>:<div className="academy-coming-art"><div className="academy-art-glow"/><div className="academy-art-lines"><i/><i/><i/></div><div className="academy-play-orb"><Play size={28} fill="currentColor"/></div><span className="academy-art-brand">TANSHU ONLINE</span></div>}
      <span className="academy-coming-badge">{hi?'जल्द उपलब्ध':'COMING SOON'}</span>
     </div>
     <div className="academy-video-copy"><span className="academy-video-kicker"><Video size={15}/>{hi?'वीडियो सीखें':'VIDEO LEARNING'}</span><h2>{hi?'देखकर सीखने की सुविधा':'Learn visually, step by step'}</h2><p>{hi?'इस गाइड का वीडियो तैयार किया जा रहा है। प्रकाशित होने तक वीडियो खरीदना और चलाना उपलब्ध नहीं है।':'The video for this guide is being prepared. Purchase and playback remain unavailable until it is published.'}</p><div className="academy-lock-note"><LockKeyhole size={16}/>{hi?'अभी कोई भुगतान या वीडियो एक्सेस नहीं':'No payment or video access is available yet'}</div></div>
    </section>
    <div className="generic-learning-tabs" role="tablist">
     <button className={mode==='read'?'active':''} onClick={()=>setMode('read')}><BookOpen size={17}/>{hi?'विषय देखें':'View outline'}</button>
     <button className={mode==='audio'?'active':''} onClick={()=>setMode('audio')}><Headphones size={17}/>{hi?'गाइड सुनें':'Listen to guide'}</button>
     <button className={mode==='video'?'active':''} onClick={()=>setMode('video')}><Video size={17}/>{hi?'वीडियो देखें':'Watch video'}</button>
    </div>
    <section className="generic-mode-content">
     {mode==='video'?<><h2>{hi?'वीडियो जल्द उपलब्ध होगा':'Video coming soon'}</h2><p>{hi?'वीडियो तैयार और प्रकाशित होने पर इसी जगह उपलब्ध होगा। तब तक कोई खरीद, भुगतान या प्लेबैक शुरू नहीं होगा।':'The video will appear here once it is ready and published. No checkout, payment or playback can start before then.'}</p></>:mode==='audio'?<><h2>{hi?'इस गाइड का संक्षिप्त ऑडियो':'Guide audio overview'}</h2><p>{hi?'नीचे दिए गए विषयों का संक्षिप्त परिचय डिवाइस की आवाज़ में सुनें।':'Listen to a short overview of the listed topics using your device voice.'}</p><button className="generic-audio-button" onClick={speak}><Headphones size={16}/>{speaking?(hi?'सुनना बंद करें':'Stop listening'):(hi?'सुनना शुरू करें':'Start listening')}</button></>:<><h2>{hi?'इस गाइड की रूपरेखा':'Guide outline'}</h2><p>{hi?'यह अभी पूरी लिखित गाइड नहीं है। यहाँ केवल विषयों की रूपरेखा और शुरुआती जानकारी दी गई है। पूरी गाइड प्रकाशित होने पर इसी जगह उपलब्ध होगी।':'This is not the complete written guide yet. Only an outline and introductory information are available here. The full guide will appear here when published.'}</p><ul>{guide.topics.map(topic=><li key={topic}>{topic}</li>)}</ul></>}
    </section>
    <p className="generic-guide-footnote">{hi?'जानकारी प्रकाशित होने पर इसी गाइड में अपडेट होगी। सरकारी नियमों के लिए संबंधित विभाग के आधिकारिक स्रोत को अंतिम मानें।':'This guide will be updated here when content is published. Always treat the relevant authority’s official source as definitive.'}</p>
   </div>
  </div>
 </div>;
}
