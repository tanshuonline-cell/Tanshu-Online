import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, Users, Save, AlertCircle } from 'lucide-react';
import { WebsiteMemberOverview } from './WebsiteMemberOverview';

type Customer = { id: string; email: string; display_name?: string; status: string; created_at: string; last_login_at: string };
const options = [{ id: 'whatsapp', label: 'WhatsApp' }, { id: 'email', label: 'Email' }, { id: 'instagram', label: 'Instagram' }, { id: 'facebook', label: 'Facebook' }];

export const ContactAccessManager: React.FC = () => {
  const [enabled, setEnabled] = useState(true);
  const [channels, setChannels] = useState<string[]>(options.map(item => item.id));
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true); setNotice('');
    try {
      const response = await fetch('/api/admin/contact-access', { credentials: 'include', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to load contact access settings.');
      setEnabled(Boolean(data.settings.enabled));
      setChannels(Array.isArray(data.settings.channels) ? data.settings.channels : []);
      setCustomers(Array.isArray(data.customers) ? data.customers : []);
      setGoogleConfigured(Boolean(data.googleConfigured));
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to load contact access settings.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const save = async (nextEnabled = enabled, nextChannels = channels) => {
    setSaving(true); setNotice('');
    try {
      const response = await fetch('/api/admin/contact-access', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'settings', enabled: nextEnabled, channels: nextChannels }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to save settings.');
      setNotice('Contact access settings saved successfully.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to save settings.'); }
    finally { setSaving(false); }
  };
  const updateCustomer = async (customer: Customer) => {
    const status = customer.status === 'active' ? 'suspended' : 'active';
    try {
      const response = await fetch('/api/admin/contact-access', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'customer-status', customerId: customer.id, status }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to update customer.');
      await load();
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to update customer.'); }
  };

  return <div className="space-y-6">
    <WebsiteMemberOverview />
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold text-white">Website Contact Access</h2><p className="mt-1 text-xs text-slate-400">Manage free Google sign-in required before customers contact TANSHU ONLINE.</p></div><button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white"><RefreshCw className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />Refresh</button></div>
    {notice && <div className="flex items-start gap-2 rounded-xl border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-200"><AlertCircle className="h-4 w-4 shrink-0" />{notice}</div>}
    <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-extrabold text-white">Require customer sign-in before contact</h3><p className="mt-1 text-[11px] text-slate-400">Visitors can still browse the website and use public tools without signing in.</p></div><label className="flex items-center gap-2 text-xs font-bold text-white"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} /> Gate enabled</label></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">{options.map(item => <label key={item.id} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200"><input type="checkbox" checked={channels.includes(item.id)} onChange={event => setChannels(current => event.target.checked ? [...current, item.id] : current.filter(value => value !== item.id))} /> Require sign-in for {item.label}</label>)}</div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className={googleConfigured ? 'text-[11px] text-emerald-300' : 'text-[11px] text-amber-300'}>{googleConfigured ? 'Google OAuth Client ID detected' : 'Google OAuth Client ID still needs Cloudflare configuration'}</p><button onClick={() => void save()} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Save className="h-3.5 w-3.5" />{saving ? 'Saving…' : 'Save Contact Settings'}</button></div>
    </section>
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3"><Users className="h-4 w-4 text-emerald-400" /><div><h3 className="text-sm font-extrabold text-white">Contact Customer Accounts ({customers.length})</h3><p className="text-[10px] text-slate-500">Google-verified Gmail accounts and account status</p></div></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-slate-900 text-[10px] uppercase text-slate-400"><tr><th className="p-3">Customer Gmail</th><th className="p-3">Name</th><th className="p-3">Status</th><th className="p-3">Last Login</th><th className="p-3">Manage</th></tr></thead><tbody className="divide-y divide-slate-800">{customers.length ? customers.map(customer => <tr key={customer.id}><td className="p-3 font-semibold text-white">{customer.email}</td><td className="p-3 text-slate-300">{customer.display_name || '—'}</td><td className="p-3 text-slate-300">{customer.status}</td><td className="p-3 text-slate-400">{customer.last_login_at ? new Date(customer.last_login_at).toLocaleString() : '—'}</td><td className="p-3"><button onClick={() => void updateCustomer(customer)} className={customer.status === 'active' ? 'rounded bg-red-950 px-2 py-1 text-[10px] font-bold text-red-200' : 'rounded bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-200'}>{customer.status === 'active' ? 'Suspend' : 'Restore'}</button></td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-slate-500">No website contact customers have signed in yet.</td></tr>}</tbody></table></div>
    </section>
    <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-3 text-[11px] text-slate-400"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />Admin access remains protected by the existing separate username and password login. Customer contact accounts do not receive admin permissions.</div>
  </div>;
};
