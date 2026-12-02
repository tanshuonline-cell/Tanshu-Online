import React, { useEffect, useState } from 'react';
import { RefreshCw, Users, UserCheck, CalendarDays, Tags } from 'lucide-react';

type Member = { id: string; email: string; display_name?: string; status: string; created_at: string; last_login_at: string; categories?: string };
type Data = { totals: { all: number; active: number; today: number }; categories: { category: string; members: number }[]; members: Member[] };

export const WebsiteMemberOverview: React.FC = () => {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/website-members', { credentials: 'include', cache: 'no-store' });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to load website members.');
      setData(result);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load website members.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const number = (value: number) => new Intl.NumberFormat('en-IN').format(value || 0);
  const updateStatus = async (member: Member) => {
    const status = member.status === 'active' ? 'suspended' : 'active';
    try {
      const response = await fetch('/api/admin/website-members', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ memberId: member.id, status }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Unable to update member status.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update member status.'); }
  };
  return <section className="space-y-4 rounded-2xl border border-emerald-800/60 bg-slate-950 p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-extrabold text-white">Unified Website Members</h2><p className="mt-1 text-[11px] text-slate-400">One Google identity is counted once, even when it signs in for multiple services.</p></div>
      <button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white"><RefreshCw className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />Refresh</button>
    </div>
    {error && <div className="rounded-lg border border-amber-700 bg-amber-950/30 p-3 text-xs text-amber-200">{error}</div>}
    {data && <>
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3"><div className="flex items-center gap-2 text-[11px] text-slate-400"><Users className="h-4 w-4" />Unique members</div><div className="mt-1 text-2xl font-black text-emerald-300">{number(data.totals.all)}</div></div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3"><div className="flex items-center gap-2 text-[11px] text-slate-400"><UserCheck className="h-4 w-4" />Active members</div><div className="mt-1 text-2xl font-black text-white">{number(data.totals.active)}</div></div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-3"><div className="flex items-center gap-2 text-[11px] text-slate-400"><CalendarDays className="h-4 w-4" />Joined today</div><div className="mt-1 text-2xl font-black text-white">{number(data.totals.today)}</div></div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3"><div className="mb-2 flex items-center gap-2 text-xs font-bold text-white"><Tags className="h-4 w-4 text-emerald-400" />Category-wise members (unique within each category)</div>
        {data.categories.length ? <div className="grid gap-2 sm:grid-cols-2">{data.categories.map(item => <div key={item.category} className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 text-xs"><span className="text-slate-300">{item.category.replaceAll('_',' ')}</span><strong className="text-emerald-300">{number(item.members)}</strong></div>)}</div> : <p className="text-xs text-slate-500">No category activity recorded yet.</p>}
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-800"><div className="border-b border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-white">Member directory ({data.members.length} latest, maximum 500)</div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="bg-slate-900/70 text-[10px] uppercase text-slate-500"><tr><th className="p-3">Gmail</th><th className="p-3">Name</th><th className="p-3">Categories</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3">Manage</th></tr></thead><tbody className="divide-y divide-slate-800">{data.members.map(member => <tr key={member.id}><td className="p-3 font-semibold text-white">{member.email}</td><td className="p-3 text-slate-300">{member.display_name || '—'}</td><td className="p-3 text-slate-400">{member.categories || '—'}</td><td className="p-3 text-slate-400">{member.created_at ? new Date(member.created_at + 'Z').toLocaleString() : '—'}</td><td className="p-3 text-slate-300">{member.status}</td><td className="p-3"><button onClick={() => void updateStatus(member)} className={member.status === 'active' ? 'rounded bg-red-950 px-2 py-1 text-[10px] font-bold text-red-200' : 'rounded bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-200'}>{member.status === 'active' ? 'Suspend' : 'Restore'}</button></td></tr>)}</tbody></table></div></div>
    </>}
    {!data && !error && <p className="text-xs text-slate-500">{loading ? 'Loading member records…' : 'Member analytics will appear here.'}</p>}
    <p className="text-[10px] text-slate-500">Category totals can overlap: one member may appear in multiple categories. The Unique members total is deduplicated.</p>
  </section>;
};
