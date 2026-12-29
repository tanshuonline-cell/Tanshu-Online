import { useEffect } from 'react';
import PremiumGuidesApp from '../../../premium-guides/src/App';
import premiumGuidesStyles from '../../../premium-guides/src/styles.css?inline';

// Load the existing Premium Guides visual system only while this first-party route is mounted.
// This keeps its legacy global CSS from affecting the rest of Tanshu Online.
// The guide experience itself remains on the main site's origin and uses its existing API.
export default function PremiumGuidesRoute() {
  useEffect(() => {
    const style = document.createElement('style');
    style.dataset.tanshuPremiumGuides = 'true';
    style.textContent = premiumGuidesStyles + '\n.tanshu-pg-route-enter{min-height:100vh;animation:tanshu-pg-enter 390ms cubic-bezier(.22,.61,.36,1) both;will-change:opacity,filter,transform}@keyframes tanshu-pg-enter{from{opacity:0;filter:blur(4px);transform:translateY(5px) scale(.998)}to{opacity:1;filter:blur(0);transform:translateY(0) scale(1)}}@media(prefers-reduced-motion:reduce){.tanshu-pg-route-enter{animation:none;filter:none;transform:none;opacity:1}}';
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  return <div className="tanshu-pg-route-enter"><PremiumGuidesApp /></div>;
}
