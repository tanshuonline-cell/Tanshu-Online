import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Menu, Play, Search, ShoppingCart, X } from 'lucide-react';

export type DemoKind = 'landing' | 'business' | 'professional' | 'ecommerce' | 'mobile' | 'webapp' | 'software' | 'creative';
type Props = { kind: DemoKind; onClose: () => void; hindi?: boolean };

const configs: Record<DemoKind, { title: string; subtitle: string; price: string; pages: string[]; brand: string; description: string }> = {
  landing: { title:'Simple Landing Page', subtitle:'A focused one-page website for one offer or service.', price:'₹5,000–₹8,000', pages:['Complete Landing Page'], brand:'NOVA STUDIO', description:'Creative websites that help your business grow.' },
  business: { title:'Business Website (5 pages)', subtitle:'A complete small-business website with five separate pages.', price:'₹10,000–₹25,000', pages:['Home','About Us','Our Services','Service Detail','Gallery / Projects','Testimonials','Blog / Updates','FAQ','Pricing','Contact Us'], brand:'NORTHSTAR BUSINESS', description:'Trusted solutions. Real people. Better business.' },
  professional: { title:'Professional Business Website', subtitle:'A premium multi-page website with detailed service and portfolio pages.', price:'₹20,000–₹50,000+', pages:['Home','About','Services Overview','Service Detail','Portfolio','Testimonials','Blog / Updates','Contact'], brand:'ATELIER GROUP', description:'A more thoughtful way to do business.' },
  ecommerce: { title:'E-commerce Website', subtitle:'A sample online store with product, cart and checkout screens.', price:'₹20,000–₹80,000+', pages:['Home','Shop','Product Detail','Shopping Cart','Checkout','My Account'], brand:'URBAN CART', description:'Everyday essentials, delivered with care.' },
  mobile: { title:'Mobile Application Demo', subtitle:'Android app sample screens with bottom navigation and working tabs.', price:'₹20,000–₹1,50,000+', pages:['Welcome / Login','Home','Services','Bookings','Profile'], brand:'SEVA CONNECT', description:'Your services, one tap away.' },
  webapp: { title:'Web Application Demo', subtitle:'An interactive customer and operations portal.', price:'₹25,000–₹1,00,000+', pages:['Login','Dashboard','Applications','New Application','Reports'], brand:'WORKFLOW DESK', description:'Manage requests. Track progress. Stay in control.' },
  software: { title:'Custom Software Demo', subtitle:'A sample business operations system with separate modules.', price:'₹30,000–₹1,00,000+', pages:['Overview','Inventory','Billing','Customers','Staff','Reports'], brand:'BIZFLOW ERP', description:'Your business operations in one workspace.' },
  creative: { title:'Graphic & Creative Design Gallery', subtitle:'A portfolio of sample brand and marketing assets.', price:'From ₹1,500', pages:['Brand Identity','Social Media','Poster / Banner','Business Stationery'], brand:'MINT CREATIVE', description:'Visuals that make your brand memorable.' }
};

const copy: Record<string, {heading:string; body:string; bullets:string[]; action:string}> = {
  'Complete Landing Page': {heading:'Make a strong first impression.',body:'This is one complete, scrollable landing page. Its hero, benefits, services, testimonials and contact sections are all part of this single page — not separate paid pages.',bullets:['Hero banner and clear call to action','Benefits, services and testimonials sections','Contact form and WhatsApp enquiry section'],action:'Get a free consultation'},
  'Benefits': {heading:'Why customers choose us',body:'Show the value of your service in a quick, easy-to-scan layout.',bullets:['Simple process','Transparent communication','Support after delivery'],action:'Explore benefits'},
  'Services': {heading:'Services designed around you',body:'Present your key offerings with clear descriptions and enquiry links.',bullets:['Website design','Digital marketing','Business support'],action:'View services'},
  'Testimonials': {heading:'What our customers say',body:'A dedicated section for genuine customer feedback and trust signals.',bullets:['Verified client feedback','Project outcomes','Ratings and reviews'],action:'Read more reviews'},
  'Contact': {heading:'Let’s start a conversation',body:'A contact section with business details, enquiry form and WhatsApp contact.',bullets:['Name and phone fields','Project enquiry','WhatsApp contact'],action:'Send enquiry'},
  'Home': {heading:'Welcome to Northstar Business',body:'A professional homepage introducing the business, its services and why customers trust it.',bullets:['Hero banner and overview','Featured services','Recent projects and testimonials'],action:'Explore our services'},
  'About Us': {heading:'A team focused on your goals',body:'Share the company story, values, team and experience on a dedicated page.',bullets:['Our story','Mission and values','Meet the team'],action:'Meet the team'},
  'Our Services': {heading:'What we do',body:'A dedicated services page with individual service summaries and clear next steps.',bullets:['Service categories','What is included','Request a quotation'],action:'Request a quote'},
  'Gallery / Projects': {heading:'Selected work and projects',body:'A visual portfolio page to help customers understand the quality of work.',bullets:['Project gallery','Before and after','Project descriptions'],action:'View projects'},
  'Contact Us': {heading:'Talk to our team',body:'Contact details, map placeholder, opening hours and a structured enquiry form.',bullets:['Contact information','Enquiry form','Location and hours'],action:'Contact now'},
  'FAQ': {heading:'Frequently asked questions',body:'A separate FAQ page that answers common customer questions and reduces enquiry friction.',bullets:['Common questions','Clear answers','Support links'],action:'Ask a question'},
  'Pricing': {heading:'Packages and pricing',body:'A dedicated pricing page with package comparisons, inclusions and a quotation CTA.',bullets:['Package comparison','What is included','Request a custom quote'],action:'Choose a package'},
  'Services Overview': {heading:'Solutions for growing teams',body:'A premium overview that links to detailed pages for each service.',bullets:['Service categories','Process and deliverables','Dedicated detail pages'],action:'Explore solutions'},
  'Service Detail': {heading:'A dedicated service page',body:'A complete page for one service, including process, benefits, FAQs and enquiry CTA.',bullets:['Detailed scope','Process and timeline','Frequently asked questions'],action:'Discuss this service'},
  'Portfolio': {heading:'Work that speaks for itself',body:'Case studies and project examples with room for real client screenshots.',bullets:['Case study cards','Project goals and results','Gallery'],action:'View case studies'},
  'Blog / Updates': {heading:'Ideas, news and updates',body:'An editorial page for articles, announcements and search-friendly content.',bullets:['Article listing','Categories','Individual article pages'],action:'Read updates'},
  'Shop': {heading:'Shop the collection',body:'A product listing page with categories, filters and product cards.',bullets:['Product grid','Category filters','Search and sorting'],action:'Browse products'},
  'Product Detail': {heading:'Every product, clearly presented',body:'A product page with gallery, price, variants and add-to-cart interaction.',bullets:['Product images','Options and quantity','Add to cart'],action:'Add to cart'},
  'Shopping Cart': {heading:'Your shopping cart',body:'Review items and quantities before checkout.',bullets:['Cart items','Quantity controls','Order summary'],action:'Continue to checkout'},
  'Checkout': {heading:'Secure checkout flow',body:'A sample checkout layout with delivery and payment selection. No real payment is taken in this demo.',bullets:['Delivery details','Order summary','Payment method selection'],action:'Place demo order'},
  'My Account': {heading:'Your customer account',body:'A customer area for profile, addresses and order history.',bullets:['Profile details','Saved addresses','Order history'],action:'View orders'},
  'Welcome / Login': {heading:'Welcome to Seva Connect',body:'A simple sign-in screen for customers to access their services.',bullets:['Phone number field','OTP placeholder','Privacy notice'],action:'Continue'},
  'Bookings': {heading:'Your bookings',body:'Track service requests and see their current status.',bullets:['Booking reference','Status timeline','Support contact'],action:'Track booking'},
  'Profile': {heading:'Your profile',body:'Manage contact details and app preferences.',bullets:['Personal details','Notifications','Help and support'],action:'Save profile'},
  'Login': {heading:'Sign in to Workflow Desk',body:'A secure entry point for staff and customers.',bullets:['Email and password','Forgot password','Role-based access'],action:'Sign in'},
  'Dashboard': {heading:'Operations dashboard',body:'A quick overview of activity, pending work and recent updates.',bullets:['Summary metrics','Pending tasks','Recent activity'],action:'View details'},
  'Applications': {heading:'Application register',body:'Search and track submitted customer applications.',bullets:['Search and filters','Status tracking','Application details'],action:'Open application'},
  'New Application': {heading:'Create a new application',body:'A structured form with validation and a review step.',bullets:['Customer information','Service selection','Submit for review'],action:'Save draft'},
  'Reports': {heading:'Reports and insights',body:'A reporting view with date filters and export actions.',bullets:['Daily / monthly totals','Status breakdown','Export report'],action:'Export sample'},
  'Overview': {heading:'Business overview',body:'A summary of business performance and quick actions.',bullets:['Today’s sales','Low-stock alerts','Quick shortcuts'],action:'Open module'},
  'Inventory': {heading:'Inventory management',body:'Track stock, product details and reorder levels.',bullets:['Product register','Stock in / out','Low-stock alerts'],action:'Add product'},
  'Billing': {heading:'Billing and invoices',body:'Prepare sample invoices and view payment status.',bullets:['Create invoice','Tax and totals','Print-ready bill'],action:'Create bill'},
  'Customers': {heading:'Customer records',body:'Keep customer information and purchase history organised.',bullets:['Customer list','Contact details','Purchase history'],action:'Add customer'},
  'Staff': {heading:'Staff and roles',body:'Manage team members and assign access by role.',bullets:['Staff directory','Role permissions','Attendance placeholder'],action:'Add staff'},
  'Brand Identity': {heading:'A memorable brand identity',body:'Logo concepts, colour palette and typography shown together.',bullets:['Primary logo','Colour system','Typography pairing'],action:'Request brand kit'},
  'Social Media': {heading:'Social media creative set',body:'A consistent set of feed posts and story layouts for campaigns.',bullets:['Feed post templates','Story creatives','Campaign variations'],action:'Request creatives'},
  'Poster / Banner': {heading:'Promotional poster and banner',body:'Print and digital layouts designed for a clear message.',bullets:['Event poster','Web banner','Print-ready artwork'],action:'Request a design'},
  'Business Stationery': {heading:'Business stationery set',body:'A coordinated set of business cards, letterhead and brochure pages.',bullets:['Business card','Letterhead','Brochure layout'],action:'View stationery'}
};

export const ServiceDemoShowcase: React.FC<Props> = ({kind,onClose,hindi=false}) => {
  const config = configs[kind];
  const [active, setActive] = useState(config.pages[0]);
  const [cart, setCart] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const current = copy[active] || {heading:active,body:'A separate sample screen in this package demo.',bullets:['Dedicated layout','Clear information','Customer action'],action:'Explore'};
  const isApp = kind === 'mobile';
  const isCreative = kind === 'creative';
  const title = hindi ? config.title : config.title;
  const whatsapp = 'https://wa.me/919360714846?text=' + encodeURIComponent('Hello TANSHU ONLINE, I viewed the '+config.title+' demo and would like details.');
  return <div className="fixed inset-0 z-[10060] overflow-y-auto bg-slate-950/80 p-2 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-label={title}>
    <div className="mx-auto my-2 max-w-6xl overflow-hidden rounded-3xl bg-slate-100 shadow-2xl sm:my-5">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="min-w-0"><div className="text-[10px] font-black tracking-[.18em] text-amber-700">TANSHU ONLINE • SAMPLE PREVIEW</div><h2 className="truncate text-base font-black text-slate-950 sm:text-lg">{config.title}</h2><p className="text-[11px] text-slate-500">{config.subtitle}</p></div>
        <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200" aria-label="Close demo"><X size={19}/></button>
      </div>
      <div className="grid gap-0 lg:grid-cols-[230px_1fr]">
        <aside className="border-b border-slate-200 bg-white p-4 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-black tracking-widest text-slate-500">DEMO PAGES / SCREENS</span><span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">{config.pages.length} views</span></div>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">{config.pages.map((page,i)=><button key={page} onClick={()=>{setActive(page);setNotice('');setMenuOpen(false)}} className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition lg:w-full ${active===page?'bg-slate-950 text-white':'bg-slate-100 text-slate-600 hover:bg-amber-50'}`}><span className="whitespace-nowrap">{String(i+1).padStart(2,'0')} · {page}</span>{active===page&&<ChevronRight size={14}/>}</button>)}</div>
          <div className="mt-5 rounded-2xl bg-amber-50 p-3"><div className="text-[10px] font-black tracking-wider text-amber-900">PACKAGE INDICATIVE PRICE</div><div className="mt-1 text-lg font-black text-slate-950">{config.price}</div><p className="mt-1 text-[10px] leading-4 text-slate-600">Final scope and quotation depend on your requirements.</p><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white">Enquire about this demo</a></div>
        </aside>
        <main className="min-w-0 p-3 sm:p-6">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-slate-950 text-xs font-black text-white">{config.brand.slice(0,1)}</div><span className="text-xs font-black tracking-wide text-slate-900">{config.brand}</span></div>
              <nav className="hidden items-center gap-4 md:flex">{config.pages.slice(0,4).map(p=><button key={p} onClick={()=>setActive(p)} className={`text-[10px] font-bold ${active===p?'text-amber-700':'text-slate-500'}`}>{p}</button>)}</nav>
              <button onClick={()=>setMenuOpen(!menuOpen)} className="rounded-lg bg-slate-100 p-2 text-slate-700 md:hidden" aria-label="Toggle menu"><Menu size={16}/></button>
              <button onClick={()=>setNotice('This is a sample interaction. No real order or submission is created.')} className="rounded-full bg-amber-500 px-3 py-2 text-[10px] font-black text-slate-950">{isApp?'Get Started':kind==='ecommerce'?'Cart ('+cart+')':'Let’s Talk'}</button>
            </header>
            {menuOpen&&<div className="flex flex-wrap gap-2 border-b border-slate-100 p-3 md:hidden">{config.pages.map(p=><button key={p} onClick={()=>{setActive(p);setMenuOpen(false)}} className="rounded-lg bg-slate-100 px-3 py-2 text-xs">{p}</button>)}</div>}
            {isCreative ? <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">{['Primary logo concept','Social campaign artwork','Promotional poster','Business stationery'].map((item,i)=><div key={item} className={`flex min-h-44 flex-col justify-between rounded-2xl p-5 ${i===0?'bg-slate-950 text-white':i===1?'bg-amber-100 text-slate-950':i===2?'bg-indigo-950 text-white':'bg-emerald-100 text-slate-950'}`}><span className="text-[9px] font-black tracking-[.2em] opacity-70">MINT CREATIVE / SAMPLE 0{i+1}</span><div><div className="text-2xl font-black tracking-tight">{i===0?'MINT.':i===1?'GROW\nTOGETHER':i===2?'MAKE IT\nMATTER':'YOUR BRAND'}</div><p className="mt-2 text-xs opacity-70">{item}</p></div></div>)}</div> :
            <div className={`relative overflow-hidden p-5 sm:p-9 ${isApp?'mx-auto min-h-[540px] max-w-sm rounded-[2rem] border-[8px] border-slate-900 bg-slate-50':'min-h-[420px]'}`}>
              {isApp&&<div className="mb-5 flex justify-between text-[10px] font-bold text-slate-500"><span>9:41</span><span>● ● ●</span></div>}
              {kind==='ecommerce'&&<div className="mb-4 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2"><Search size={15}/><span className="text-xs text-slate-500">Search products...</span><span className="ml-auto"><ShoppingCart size={16}/></span></div>}
              <div className="grid items-center gap-6 md:grid-cols-2">
                <div><span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-900">SAMPLE PAGE · {active.toUpperCase()}</span><h3 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">{current.heading}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{current.body}</p><button onClick={()=>{if(kind==='ecommerce'&&active==='Product Detail')setCart(v=>v+1);setNotice(kind==='ecommerce'&&active==='Product Detail'?'Demo cart updated.':'This is a sample interaction. No real data is submitted.')}} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-xs font-extrabold text-white">{current.action}<ArrowRight size={14}/></button></div>
                <div className="rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-slate-100 p-5 sm:p-7"><div className="rounded-xl border border-white/80 bg-white/80 p-4 shadow-sm"><div className="mb-4 flex items-center justify-between"><span className="text-[9px] font-black tracking-widest text-amber-800">{config.brand}</span><span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold text-emerald-800">DEMO</span></div><div className="h-3 w-3/4 rounded bg-slate-200"/><div className="mt-2 h-3 w-1/2 rounded bg-slate-100"/><div className="mt-5 grid grid-cols-2 gap-2">{current.bullets.map((b,i)=><div key={b} className="rounded-lg bg-slate-50 p-3"><div className="mb-2 grid h-6 w-6 place-items-center rounded-md bg-amber-200 text-[10px] font-black">{i+1}</div><div className="text-[10px] font-bold text-slate-700">{b}</div></div>)}</div></div></div>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">{current.bullets.map((b,i)=><div key={b} className="rounded-xl border border-slate-200 p-4"><CheckCircle2 className="text-emerald-600" size={17}/><h4 className="mt-2 text-xs font-extrabold text-slate-900">{b}</h4><p className="mt-1 text-[10px] leading-4 text-slate-500">This area is a separate part of the {active.toLowerCase()} screen.</p></div>)}</div>
              {isApp&&<div className="absolute bottom-3 left-5 right-5 flex justify-around rounded-full bg-white p-3 shadow-lg">{['Home','Services','Bookings','Profile'].map(p=><button key={p} onClick={()=>setActive(config.pages.includes(p)?p:config.pages[0])} className="text-[9px] font-bold text-slate-600">{p}</button>)}</div>}
            </div>}
            {notice&&<div className="border-t border-amber-100 bg-amber-50 px-5 py-3 text-xs font-semibold text-amber-900">{notice}</div>}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-[10px] text-slate-400 sm:px-6"><span>Illustrative demo • Content and branding are sample-only</span><span className="inline-flex items-center gap-1"><Play size={11}/> Interactive preview</span></footer>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3"><button onClick={()=>setActive(config.pages[Math.max(0,config.pages.indexOf(active)-1)])} disabled={config.pages.indexOf(active)===0} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft size={14}/> Previous</button><span className="text-[10px] font-semibold text-slate-500">{config.pages.indexOf(active)+1} / {config.pages.length} screens</span><button onClick={()=>setActive(config.pages[Math.min(config.pages.length-1,config.pages.indexOf(active)+1)])} disabled={config.pages.indexOf(active)===config.pages.length-1} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">Next <ArrowRight size={14}/></button></div>
          <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">This is a front-end concept preview, not a production website or connected business system. Real functionality is scoped and quoted separately.</p>
        </main>
      </div>
    </div>
  </div>;
};
