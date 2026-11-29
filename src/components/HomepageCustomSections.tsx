import React, { useEffect, useState } from 'react';
import { useSiteMedia } from '../context/SiteMediaContext';

type Section = { id: string; title: string; body: string; image?: string };
export const HomepageCustomSections: React.FC = () => {
  const [sections, setSections] = useState<Section[]>([]);
  const { media } = useSiteMedia();
  useEffect(() => {
    fetch('/api/homepage-content', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data?.success && Array.isArray(data.content?.sections)) setSections(data.content.sections); })
      .catch(() => {});
  }, []);
  if (!sections.length) return null;
  return <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
    {sections.map(section => <section key={section.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {(media['section:'+section.id]?.imageUrl || section.image) && <img src={media['section:'+section.id]?.imageUrl || section.image || ''} alt={section.title || 'Homepage section image'} className="mb-4 max-h-[28rem] w-full rounded-xl object-contain"/>}{section.title.trim() && <h2 className="text-xl font-extrabold text-slate-900">{section.title}</h2>}
      {section.body.trim() && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{section.body}</p>}
    </section>)}
  </div>;
};
