import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CustomerContactAuthModal } from './CustomerContactAuthModal';

type ContactChannel = 'whatsapp' | 'email' | 'instagram' | 'facebook';
const channelFor = (href: string): ContactChannel | null => {
  if (href.toLowerCase().startsWith('mailto:')) return 'email';
  try {
    const host = new URL(href).hostname.toLowerCase();
    if (host === 'wa.me' || host === 'whatsapp.com' || host.endsWith('.whatsapp.com')) return 'whatsapp';
    if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram';
    if (host === 'facebook.com' || host.endsWith('.facebook.com')) return 'facebook';
  } catch { return null; }
  return null;
};

export const CustomerContactGate: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [channels, setChannels] = useState<ContactChannel[]>(['whatsapp','email','instagram','facebook']);
  const pendingUrl = useRef('');
  const pendingWindow = useRef<Window | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch('/api/customer-contact/session', { credentials: 'include', cache: 'no-store' });
      const data = await response.json();
      setAuthenticated(Boolean(data.authenticated));
      setEnabled(data.enabled !== false);
      if (Array.isArray(data.channels)) setChannels(data.channels);
    } catch {
      setAuthenticated(false);
      setEnabled(true);
    }
  }, []);

  useEffect(() => { void refreshSession(); }, [refreshSession]);

  useEffect(() => {
    const intercept = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('a[href]') as HTMLAnchorElement | null : null;
      if (!target) return;
      const href = target.href;
      const channel = channelFor(href);
      if (!channel || !channels.includes(channel) || !enabled || authenticated) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      pendingUrl.current = href;
      pendingWindow.current = target.target === '_blank' ? window.open('about:blank', '_blank') : null;
      setOpen(true);
    };
    document.addEventListener('click', intercept, true);
    return () => document.removeEventListener('click', intercept, true);
  }, [authenticated, channels, enabled]);

  const complete = () => {
    setAuthenticated(true);
    setOpen(false);
    const destination = pendingUrl.current;
    const popup = pendingWindow.current;
    pendingUrl.current = '';
    pendingWindow.current = null;
    if (destination) {
      if (popup && !popup.closed) popup.location.href = destination;
      else window.location.assign(destination);
    }
  };
  const close = () => {
    if (pendingWindow.current && !pendingWindow.current.closed) pendingWindow.current.close();
    pendingWindow.current = null;
    pendingUrl.current = '';
    setOpen(false);
  };
  return <CustomerContactAuthModal isOpen={open} onClose={close} onAuthenticated={complete} />;
};
