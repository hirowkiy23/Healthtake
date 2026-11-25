import { CalendarDays, CheckCircle2, Clock3, Edit3, Gift, Megaphone, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { SeasonalPromo } from '@/types/domain';
import { isPromoAvailable, promoBenefit, promoMinimum } from '@/utils/promotions';

const localDate = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const blank = (): SeasonalPromo => ({
  id: `seasonal-${Date.now()}`, title: '', description: '', code: '', season: 'Seasonal', kind: 'percent', discountPercent: 20, discountIdr: 15000, minSubtotalIdr: 30000,
  startsAt: localDate(), endsAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), isActive: true, createdAt: new Date().toISOString(),
});

export function AdminPromotionsPage() {
  const { seasonalPromos, saveSeasonalPromo, deleteSeasonalPromo, toggleSeasonalPromo } = useApp();
  const [draft, setDraft] = useState<SeasonalPromo | null>(null);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const active = seasonalPromos.filter(p => isPromoAvailable(p)).length;
  const update = <K extends keyof SeasonalPromo>(key: K, value: SeasonalPromo[K]) => setDraft(d => d ? { ...d, [key]: value } : d);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const result = saveSeasonalPromo(draft);
    setError(result.ok ? '' : result.message);
    if (result.ok) setDraft(null);
  };
  return <div className="page-enter mx-auto max-w-5xl">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary"><Sparkles className="h-4 w-4" />Admin workspace</span><h1 className="page-title mt-2">Seasonal promotions</h1><p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">Create timely offers for the HealthTake community. Available promotions appear to customers in a bottom popup.</p></div>
      <button onClick={() => { setDraft(blank()); setError(''); }} className="primary-button"><Plus className="h-4 w-4" />New promotion</button>
    </div>
    <section className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
      {[['Available now', active], ['All campaigns', seasonalPromos.length], ['Paused', seasonalPromos.filter(p => !p.isActive).length]].map(([label, value]) => <div key={label} className="rounded-2xl bg-brand-subtle p-4 sm:p-5"><p className="text-2xl font-semibold tracking-[-.04em] sm:text-3xl">{value}</p><p className="mt-1 text-[11px] text-neutral-500 sm:text-xs">{label}</p></div>)}
    </section>
    <section className="mt-8"><h2 className="section-title">Your campaigns</h2>
      {seasonalPromos.length === 0 ? <div className="mt-4 rounded-2xl bg-brand-subtle px-6 py-14 text-center"><Gift className="mx-auto h-9 w-9 text-brand-primary" /><h3 className="mt-4 font-semibold">Make the next meal a little better.</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-neutral-500">Create your first seasonal discount and preview how it will appear to customers.</p><button onClick={() => setDraft(blank())} className="secondary-button mt-5">Create a promotion</button></div> :
      <div className="mt-4 grid gap-4 lg:grid-cols-2">{seasonalPromos.map(promo => {
        const available = isPromoAvailable(promo);
        return <article key={promo.id} className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3"><div><span className={`status-pill ${available ? 'bg-emerald-50 text-emerald-700' : ''}`}><span className={`h-1.5 w-1.5 rounded-full ${available ? 'bg-brand-primary' : 'bg-neutral-400'}`} />{available ? 'Available now' : promo.isActive ? 'Scheduled / ended' : 'Paused'}</span><h3 className="mt-3 text-xl font-semibold tracking-[-.025em]">{promo.title}</h3></div><button role="switch" aria-checked={promo.isActive} aria-label={`${promo.isActive ? 'Pause' : 'Activate'} ${promo.title}`} onClick={() => toggleSeasonalPromo(promo.id)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${promo.isActive ? 'bg-brand-primary' : 'bg-neutral-300'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${promo.isActive ? 'left-6' : 'left-1'}`} /></button></div>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{promo.description || 'Seasonal savings on healthy food around UMN.'}</p>
          <div className="mt-4 flex items-end justify-between rounded-xl bg-brand-subtle p-4"><div><p className="text-lg font-semibold text-brand-primary">{promoBenefit(promo)}</p><p className="mt-1 text-xs text-neutral-500">{promoMinimum(promo)}</p></div><span className="rounded-lg bg-black px-2.5 py-1.5 font-mono text-xs text-white">{promo.code}</span></div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-neutral-500"><CalendarDays className="h-3.5 w-3.5" />{promo.startsAt} — {promo.endsAt}<span className="ml-auto">{promo.season}</span></div>
          <div className="mt-4 flex gap-2 border-t border-black/5 pt-4"><button onClick={() => { setDraft({ ...promo }); setError(''); }} className="secondary-button min-h-9 flex-1 py-2 text-xs"><Edit3 className="h-3.5 w-3.5" />Edit</button><button onClick={() => setDeleteId(promo.id)} className="secondary-button min-h-9 py-2 text-xs text-red-600"><Trash2 className="h-3.5 w-3.5" /><span className="sr-only">Delete {promo.title}</span></button></div>
        </article>;
      })}</div>}
    </section>
    {draft && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="promo-editor-title" onMouseDown={e => { if (e.target === e.currentTarget) setDraft(null); }}>
      <form onSubmit={submit} className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between"><div><span className="text-xs font-medium text-brand-primary">{seasonalPromos.some(p => p.id === draft.id) ? 'Edit campaign' : 'New campaign'}</span><h2 id="promo-editor-title" className="mt-1 text-2xl font-semibold tracking-[-.03em]">Promotion details</h2></div><button type="button" onClick={() => setDraft(null)} aria-label="Close editor" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-subtle"><X className="h-4 w-4" /></button></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium sm:col-span-2">Promotion title<input required autoFocus maxLength={60} value={draft.title} onChange={e => update('title', e.target.value)} className="field mt-2" placeholder="Fresh Start Finals" /></label>
          <label className="text-xs font-medium sm:col-span-2">Description<textarea rows={2} maxLength={140} value={draft.description} onChange={e => update('description', e.target.value)} className="field mt-2 resize-none" placeholder="Save on balanced meals during exam week." /></label>
          <label className="text-xs font-medium">Promo code<input required maxLength={20} value={draft.code} onChange={e => update('code', e.target.value.toUpperCase().replace(/\s/g, ''))} className="field mt-2 font-mono uppercase" placeholder="FRESH20" /></label><label className="text-xs font-medium">Season / label<input value={draft.season} onChange={e => update('season', e.target.value)} className="field mt-2" placeholder="Exam season" /></label>
          <label className="text-xs font-medium sm:col-span-2">Benefit<select value={draft.kind} onChange={e => update('kind', e.target.value as SeasonalPromo['kind'])} className="field mt-2"><option value="percent">Percentage off food subtotal</option><option value="fixed">Fixed amount off food subtotal</option><option value="free_delivery">Free delivery</option></select></label>
          {draft.kind === 'percent' && <label className="text-xs font-medium">Discount (%)<input type="number" required min={1} max={100} value={draft.discountPercent} onChange={e => update('discountPercent', Number(e.target.value))} className="field mt-2" /></label>}
          {draft.kind === 'fixed' && <label className="text-xs font-medium">Discount (Rp)<input type="number" required min={1000} step={1000} value={draft.discountIdr} onChange={e => update('discountIdr', Number(e.target.value))} className="field mt-2" /></label>}
          <label className="text-xs font-medium">Minimum subtotal (Rp)<input type="number" min={0} step={1000} value={draft.minSubtotalIdr} onChange={e => update('minSubtotalIdr', Number(e.target.value))} className="field mt-2" /></label>
          <label className="text-xs font-medium">Starts<input required type="date" value={draft.startsAt} onChange={e => update('startsAt', e.target.value)} className="field mt-2" /></label><label className="text-xs font-medium">Ends<input required type="date" value={draft.endsAt} onChange={e => update('endsAt', e.target.value)} className="field mt-2" /></label>
        </div>
        <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl bg-brand-subtle p-4"><span><span className="block text-sm font-medium">Available to customers</span><span className="mt-0.5 block text-xs text-neutral-500">Shows only during the selected dates.</span></span><input type="checkbox" checked={draft.isActive} onChange={e => update('isActive', e.target.checked)} className="h-5 w-5 accent-[#39925d]" /></label>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-6 flex gap-3"><button type="button" onClick={() => setDraft(null)} className="secondary-button flex-1">Cancel</button><button className="primary-button flex-1"><CheckCircle2 className="h-4 w-4" />Save promotion</button></div>
      </form>
    </div>}
    {deleteId && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-5"><div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-sm rounded-2xl bg-white p-6"><Megaphone className="h-6 w-6 text-brand-primary" /><h2 id="delete-title" className="mt-3 text-xl font-semibold">Delete this promotion?</h2><p className="mt-2 text-sm leading-6 text-neutral-500">Customers will no longer see this offer. This cannot be undone.</p><div className="mt-5 flex gap-3"><button onClick={() => setDeleteId(null)} className="secondary-button flex-1">Keep it</button><button onClick={() => { deleteSeasonalPromo(deleteId); setDeleteId(null); }} className="primary-button flex-1 bg-red-600 hover:bg-red-700">Delete</button></div></div></div>}
    <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-400"><Clock3 className="h-3.5 w-3.5" />Demo admin: campaigns are stored in this browser.</p>
  </div>;
}
