import { useMemo, useState } from 'react';
import {
  ArrowRight, BookOpenCheck, CheckCircle2, ChevronDown, Clock3, FileCheck2,
  Headphones, Languages, LockKeyhole, Menu, Search, ShieldCheck, Sparkles,
  Volume2, X,
} from 'lucide-react';

type Guide = {
  id: string;
  title: string;
  hindi: string;
  category: string;
  categoryHindi: string;
  description: string;
  status: 'research' | 'planned';
  icon: string;
  topics: string[];
};

const guides: Guide[] = [
  {
    id: 'aadhaar-dob',
    title: 'Aadhaar Date of Birth Correction',
    hindi: 'आधार कार्ड में जन्मतिथि सुधार',
    category: 'Aadhaar',
    categoryHindi: 'आधार सेवाएँ',
    description: 'पहली बार सुधार, पहले से अपडेट, जन्म प्रमाण-पत्र की स्थिति और विशेष मामलों को समझने की तैयारी।',
    status: 'research',
    icon: '01',
    topics: ['कौन-सा प्रमाण मान्य है', 'पहले और दोबारा अपडेट में अंतर', 'रिक्वेस्ट रिजेक्ट होने पर क्या करें'],
  },
  {
    id: 'aadhaar-name',
    title: 'Aadhaar Name & Surname Correction',
    hindi: 'आधार में नाम और सरनेम सुधार',
    category: 'Aadhaar',
    categoryHindi: 'आधार सेवाएँ',
    description: 'नाम की स्पेलिंग, सरनेम, दस्तावेज़ों के अंतर और सही अपडेट प्रक्रिया की गाइड।',
    status: 'planned',
    icon: '02',
    topics: ['नाम के प्रमाण', 'दस्तावेज़ों में अंतर', 'अपडेट स्टेटस'],
  },
  {
    id: 'birth-delayed',
    title: 'Delayed Birth Certificate Registration',
    hindi: 'पुराना जन्म प्रमाण-पत्र कैसे बनवाएँ',
    category: 'Birth Certificate',
    categoryHindi: 'जन्म प्रमाण-पत्र',
    description: 'देरी की अवधि के अनुसार रजिस्ट्रेशन प्रक्रिया, सक्षम अधिकारी और जरूरी प्रमाण।',
    status: 'planned',
    icon: '03',
    topics: ['21 दिन के बाद की प्रक्रिया', 'एक वर्ष से अधिक देरी', 'स्थानीय Registrar की भूमिका'],
  },
  {
    id: 'pan-correction',
    title: 'PAN Name & Date of Birth Correction',
    hindi: 'पैन कार्ड में नाम और जन्मतिथि सुधार',
    category: 'PAN',
    categoryHindi: 'पैन सेवाएँ',
    description: 'PAN रिकॉर्ड और सहायक दस्तावेज़ों में अंतर को सही तरीके से सुलझाने की गाइड।',
    status: 'planned',
    icon: '04',
    topics: ['सही correction route', 'Aadhaar mismatch', 'आवेदन की स्थिति'],
  },
  {
    id: 'voter-correction',
    title: 'Voter ID Details Correction',
    hindi: 'वोटर आईडी में विवरण सुधार',
    category: 'Voter ID',
    categoryHindi: 'वोटर सेवाएँ',
    description: 'नाम, जन्मतिथि और रिश्तेदार के नाम में सुधार के लिए सही Form और प्रक्रिया।',
    status: 'planned',
    icon: '05',
    topics: ['Form 8', 'दस्तावेज़ अपलोड', 'आवेदन ट्रैक करना'],
  },
  {
    id: 'passport-correction',
    title: 'Passport Name & DOB Change',
    hindi: 'पासपोर्ट में नाम और जन्मतिथि बदलाव',
    category: 'Passport',
    categoryHindi: 'पासपोर्ट सेवाएँ',
    description: 'री-इश्यू, नाम बदलाव और अलग-अलग परिस्थितियों में लागू दस्तावेज़ों की जानकारी।',
    status: 'planned',
    icon: '06',
    topics: ['Re-issue कब करें', 'समर्थक दस्तावेज़', 'PSK/POPSK प्रक्रिया'],
  },
];

const categories = ['सभी गाइड', 'Aadhaar', 'Birth Certificate', 'PAN', 'Voter ID', 'Passport'];

function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('सभी गाइड');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [language, setLanguage] = useState<'hi' | 'en'>('hi');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return guides.filter((guide) => {
      const categoryMatch = category === 'सभी गाइड' || guide.category === category;
      const textMatch = !q || [guide.title, guide.hindi, guide.category, guide.categoryHindi, guide.description]
        .some((value) => value.toLocaleLowerCase().includes(q));
      return categoryMatch && textMatch;
    });
  }, [query, category]);

  const copy = language === 'hi'
    ? {
        eyebrow: 'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',
        headline: <>सरकारी दस्तावेज़ की<br /><em>उलझन अब आसान।</em></>,
        intro: 'सही प्रक्रिया समझिए, सही दस्तावेज़ तैयार कीजिए और हर कदम पर आधिकारिक स्रोत से पुष्टि कीजिए।',
        search: 'अपनी समस्या खोजें — जैसे Aadhaar DOB, नाम सुधार...',
        explore: 'गाइड देखें',
        trust: 'हर गाइड में स्पष्ट जवाब, सिर्फ लिंक नहीं।',
        featured: 'पहली विशेष गाइड',
        featuredTitle: 'आधार में जन्मतिथि सुधार',
        featuredDesc: 'हर केस एक जैसा नहीं होता। जानिए पहली बार अपडेट, पहले से अपडेट और विशेष मामलों में प्रक्रिया कैसे अलग होती है।',
        included: 'आपको गाइड में क्या मिलेगा',
        all: 'समस्या के अनुसार गाइड',
        allDesc: 'जिस काम में अटक रहे हैं, उसी से शुरुआत करें।',
        research: 'आधिकारिक स्रोतों की जाँच जारी',
        planned: 'आने वाली गाइड',
        details: 'मुख्य विषय',
        coming: 'तैयारी में',
        noResults: 'इस खोज में अभी कोई गाइड नहीं मिली। दूसरा शब्द आज़माएँ।',
        footer: 'Tanshu Online Premium Guides',
        disclaimer: 'यह स्वतंत्र जानकारी और शैक्षिक मार्गदर्शन सेवा है। यह किसी सरकारी विभाग से संबद्ध नहीं है और किसी आवेदन की स्वीकृति की गारंटी नहीं देती। अंतिम निर्णय संबंधित सरकारी प्राधिकरण का होता है।',
      }
    : {
        eyebrow: 'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',
        headline: <>Government document<br /><em>confusion, made clear.</em></>,
        intro: 'Understand the right process, prepare the right documents, and verify every important step against official sources.',
        search: 'Search your issue — Aadhaar DOB, name correction...',
        explore: 'Explore guides',
        trust: 'Clear answers for real problems, not just a list of links.',
        featured: 'First featured guide',
        featuredTitle: 'Aadhaar date of birth correction',
        featuredDesc: 'Not every case follows the same route. Understand first updates, repeat updates and exceptional situations before applying.',
        included: 'What every guide is designed to include',
        all: 'Guides by problem',
        allDesc: 'Start with the exact issue you need to solve.',
        research: 'Official-source research in progress',
        planned: 'Coming guide',
        details: 'Inside this guide',
        coming: 'In preparation',
        noResults: 'No guide matches this search yet. Try another term.',
        footer: 'Tanshu Online Premium Guides',
        disclaimer: 'Independent educational information service. Not affiliated with any government department and does not guarantee application approval. Final decisions rest with the relevant authority.',
      };

  const scrollToGuides = () => document.getElementById('guides')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Tanshu Online Premium Guides home">
          <span className="brand-mark">T<span>.</span></span>
          <span className="brand-copy"><strong>TANSHU <b>ONLINE</b></strong><small>PREMIUM GUIDES</small></span>
        </a>
        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#guides" onClick={() => setMobileMenu(false)}>{language === 'hi' ? 'सभी गाइड' : 'All guides'}</a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}>{language === 'hi' ? 'कैसे मदद मिलेगी' : 'How it works'}</a>
          <a href="#trust" onClick={() => setMobileMenu(false)}>{language === 'hi' ? 'हमारा तरीका' : 'Our approach'}</a>
        </nav>
        <div className="header-actions">
          <button className="language-button" onClick={() => setLanguage(language === 'hi' ? 'en' : 'hi')} aria-label="Change language">
            <Languages size={16} /> {language === 'hi' ? 'हिंदी' : 'English'}
          </button>
          <button className="menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot" />{copy.eyebrow}</div>
            <h1>{copy.headline}</h1>
            <p className="hero-intro">{copy.intro}</p>
            <div className="hero-search">
              <Search size={20} />
              <input value={query} onChange={(e) => { setQuery(e.target.value); setCategory('सभी गाइड'); }} placeholder={copy.search} aria-label="Search guides" />
              <button onClick={scrollToGuides}>{copy.explore}<ArrowRight size={17} /></button>
            </div>
            <div className="hero-proof"><ShieldCheck size={17} /><span>{copy.trust}</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="document-card">
              <div className="doc-top"><span className="doc-seal"><ShieldCheck size={22} /></span><span className="doc-lines"><i /><i /><i /></span><span className="doc-check"><CheckCircle2 size={23} /></span></div>
              <div className="doc-title-line" /><div className="doc-sub-line" />
              <div className="doc-fields"><span /><span /><span /><span /></div>
              <div className="doc-stamp"><FileCheck2 size={25} /><b>VERIFIED<br />SOURCES</b></div>
            </div>
            <div className="floating-note note-top"><Sparkles size={15} /> Clear steps</div>
            <div className="floating-note note-bottom"><BookOpenCheck size={16} /> Hindi + English</div>
          </div>
          <div className="hero-bottom"><span>01 / KNOW THE RULE</span><span>02 / PREPARE THE PROOF</span><span>03 / TAKE THE RIGHT STEP</span></div>
        </section>

        <section className="trust-strip" id="trust">
          <div><ShieldCheck /><span><b>{language === 'hi' ? 'आधिकारिक स्रोत' : 'Official sources'}</b><small>{language === 'hi' ? 'नियम और पोर्टल से पुष्टि' : 'Checked against rules and portals'}</small></span></div>
          <div><FileCheck2 /><span><b>{language === 'hi' ? 'दस्तावेज़ चेकलिस्ट' : 'Document checklists'}</b><small>{language === 'hi' ? 'क्या लगेगा, साफ-साफ' : 'Know what you need'}</small></span></div>
          <div><Volume2 /><span><b>{language === 'hi' ? 'सुनकर भी सीखें' : 'Listen as you learn'}</b><small>{language === 'hi' ? 'डिवाइस की आवाज़ सुविधा' : 'Device-native voice support'}</small></span></div>
          <div><LockKeyhole /><span><b>{language === 'hi' ? 'खरीद के बाद एक्सेस' : 'Access after purchase'}</b><small>{language === 'hi' ? 'अपनी गाइड फिर खोलें' : 'Reopen your guide later'}</small></span></div>
        </section>

        <section className="featured-section">
          <div className="section-kicker">{copy.featured}</div>
          <div className="featured-card">
            <div className="featured-copy">
              <span className="featured-tag"><span /> {language === 'hi' ? 'पहली गाइड पर काम चल रहा है' : 'First guide in research'}</span>
              <h2>{copy.featuredTitle}</h2>
              <p>{copy.featuredDesc}</p>
              <div className="featured-points">
                <span><CheckCircle2 /> {language === 'hi' ? 'किस स्थिति में कौन-सा नियम' : 'Rules by situation'}</span>
                <span><CheckCircle2 /> {language === 'hi' ? 'दस्तावेज़ और विकल्प' : 'Documents and alternatives'}</span>
                <span><CheckCircle2 /> {language === 'hi' ? 'रिजेक्शन के बाद अगले कदम' : 'Next steps after rejection'}</span>
              </div>
              <button className="text-link" onClick={scrollToGuides}>{language === 'hi' ? 'गाइड की रूपरेखा देखें' : 'View guide outline'} <ArrowRight size={17} /></button>
            </div>
            <div className="featured-visual">
              <div className="feature-orb" />
              <div className="feature-paper"><div className="paper-emblem">T.</div><div className="paper-rule" /><div className="paper-rule short" /><div className="paper-table"><i /><i /><i /><i /></div><div className="paper-footer"><ShieldCheck size={17} /> OFFICIAL SOURCE CHECKLIST</div></div>
              <div className="feature-caption"><Clock3 size={15} /> {language === 'hi' ? 'हर केस की अलग जाँच' : 'Case-by-case guidance'}</div>
            </div>
          </div>
        </section>

        <section className="included-section" id="how-it-works">
          <div className="section-heading"><div><div className="section-kicker">BUILT FOR REAL-WORLD PROBLEMS</div><h2>{copy.included}</h2></div><p>{language === 'hi' ? 'सिर्फ “यहाँ क्लिक करें” नहीं — समस्या से समाधान तक पूरी समझ।' : 'More than “click here” — a complete explanation from problem to next step.'}</p></div>
          <div className="included-grid">
            {[
              ['01', language === 'hi' ? 'समस्या और कारण' : 'Problem & causes', language === 'hi' ? 'गलती कहाँ है और किस नियम से जुड़ी है।' : 'Understand what went wrong and which rule applies.'],
              ['02', language === 'hi' ? 'दस्तावेज़ और विकल्प' : 'Documents & alternatives', language === 'hi' ? 'क्या जरूरी है और कोई प्रमाण न हो तो वैध विकल्प क्या हैं।' : 'What is required and which lawful alternatives may exist.'],
              ['03', language === 'hi' ? 'फॉर्म और आवेदन' : 'Forms & application', language === 'hi' ? 'फॉर्म भरने की लाइन-दर-लाइन समझ और सही पोर्टल।' : 'Form guidance and the correct official portal.'],
              ['04', language === 'hi' ? 'रिजेक्शन और समाधान' : 'Rejection & next steps', language === 'hi' ? 'रिजेक्शन का कारण समझें और सही अगला कदम जानें।' : 'Understand rejection reasons and practical next steps.'],
              ['05', language === 'hi' ? 'वीडियो और सुनने की सुविधा' : 'Video & listen mode', language === 'hi' ? 'पढ़ें, वीडियो देखें या अपने डिवाइस पर सुनें।' : 'Read, watch or listen with your device voice.'],
              ['06', language === 'hi' ? 'अपडेट और आधिकारिक लिंक' : 'Updates & official links', language === 'hi' ? 'तारीख सहित स्रोत, फॉर्म और बदलाव की जानकारी।' : 'Dated sources, forms and change history.'],
            ].map(([num, title, desc]) => <article className="included-item" key={num}><span>{num}</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}
          </div>
        </section>

        <section className="guides-section" id="guides">
          <div className="section-heading guides-heading"><div><div className="section-kicker">FIND YOUR NEXT STEP</div><h2>{copy.all}</h2><p>{copy.allDesc}</p></div><div className="guide-count">{filtered.length.toString().padStart(2, '0')} <small>GUIDES</small></div></div>
          <div className="category-row">
            {categories.map((item) => <button key={item} className={category === item ? 'category-chip active' : 'category-chip'} onClick={() => setCategory(item)}>{item === 'सभी गाइड' ? (language === 'hi' ? item : 'All guides') : item}</button>)}
          </div>
          <div className="guide-grid">
            {filtered.map((guide) => <article className="guide-card" key={guide.id}>
              <div className="guide-card-top"><span className="guide-number">{guide.icon}</span><span className={guide.status === 'research' ? 'status-pill researching' : 'status-pill'}>{guide.status === 'research' ? copy.research : copy.planned}</span></div>
              <div className="guide-category">{language === 'hi' ? guide.categoryHindi : guide.category}</div>
              <h3>{language === 'hi' ? guide.hindi : guide.title}</h3>
              <p>{guide.description}</p>
              <button className="guide-details" onClick={() => setExpanded(expanded === guide.id ? null : guide.id)} aria-expanded={expanded === guide.id}>{copy.details} <ChevronDown size={16} className={expanded === guide.id ? 'rotated' : ''} /></button>
              {expanded === guide.id && <ul className="topic-list">{guide.topics.map((topic) => <li key={topic}><CheckCircle2 size={14} />{topic}</li>)}</ul>}
              <div className="guide-card-bottom"><span><BookOpenCheck size={15} /> {language === 'hi' ? 'Hindi + English' : 'Hindi + English'}</span><span className="coming-label">{copy.coming}</span></div>
            </article>)}
            {filtered.length === 0 && <div className="empty-state">{copy.noResults}</div>}
          </div>
        </section>

        <section className="closing-cta">
          <div className="cta-icon"><Headphones size={25} /></div>
          <div><div className="section-kicker">LESS GUESSWORK. MORE CLARITY.</div><h2>{language === 'hi' ? 'सही जानकारी से शुरुआत कीजिए।' : 'Start with the right information.'}</h2><p>{language === 'hi' ? 'हर गाइड का उद्देश्य है — आपको अगला सही कदम समझाना।' : 'Every guide is designed to help you understand the next right step.'}</p></div>
          <button onClick={scrollToGuides}>{language === 'hi' ? 'गाइड खोजें' : 'Find a guide'} <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></div>
        <p>{copy.disclaimer}</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} {copy.footer}</span><span>Independent information • Official sources first</span></div>
      </footer>
    </div>
  );
}

export default App;
