import { useEffect } from 'react';
import PremiumGuidesApp from '../../../premium-guides/src/App';
import premiumGuidesStyles from '../../../premium-guides/src/styles.css?inline';

// Load the existing Premium Guides visual system only while this first-party route is mounted.
// This keeps its legacy global CSS from affecting the rest of Tanshu Online.
export default function PremiumGuidesRoute() {
  useEffect(() => {
    const style = document.createElement('style');
    style.dataset.tanshuPremiumGuides = 'true';
    style.textContent = premiumGuidesStyles;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  return <PremiumGuidesApp />;
}
