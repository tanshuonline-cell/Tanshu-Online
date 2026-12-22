import React from 'react';

export const AboutPageMeta: React.FC = () => {
  React.useEffect(() => {
    const title = 'About TANSHU ONLINE | Independent Digital Tools & Service Assistance';
    const description = 'Learn about TANSHU ONLINE, its CSC and cyber cafe tools, Digital Seva assistance, photo and document workspaces, learning resources, privacy practices and service boundaries.';
    document.title = title;
    const setMeta = (selector: string, attribute: string, key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = value;
    };
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', 'https://tanshu-online.pages.dev/about');
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = 'https://tanshu-online.pages.dev/about';
  }, []);
  return null;
};
