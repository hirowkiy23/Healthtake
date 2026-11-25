import { ArrowRight, Gift, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import type { SeasonalPromo } from '@/types/domain';
import { isPromoAvailable, promoBenefit, promoMinimum } from '@/utils/promotions';

const DISMISS_KEY = 'healthtake_dismissed_seasonal_promos';
function getDismissed(): string[] {
  try { return JSON.parse(sessionStorage.getItem(DISMISS_KEY) ?? '[]'); } catch { return []; }
}

export function SeasonalPromoPopup() {
  const { seasonalPromos, applyPromoCode } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState<string[]>(getDismissed);
  const [promo, setPromo] = useState<SeasonalPromo | null>(null);
  useEffect(() => {
    const next = seasonalPromos.find(p => isPromoAvailable(p) && !dismissed.includes(p.id)) ?? null;
    const timer = window.setTimeout(() => setPromo(next), next ? 700 : 0);
    return () => clearTimeout(timer);
  }, [seasonalPromos, dismissed]);
  if (!promo || pathname === '/admin' || pathname === '/checkout') return null;
  const dismiss = () => {
    const next = [...dismissed, promo.id];
    setDismissed(next); setPromo(null);
    try { sessionStorage.setItem(DISMISS_KEY, JSON.stringify(next)); } catch { /* Session storage may be unavailable. */ }
  };
  const claim = () => {
    const result = applyPromoCode(promo.code);
    if (result.ok) { dismiss(); navigate('/cart'); }
  };
  return <aside aria-label={`Seasonal offer: ${promo.title}`} className="promo-popup fixed right-3 bottom-[82px] left-3 z-40 mx-auto max-w-md overflow-hidden rounded-t-[56px] rounded-b-2xl bg-brand-primary px-5 pt-8 pb-4 text-white shadow-[0_10px_40px_rgba(24,59,42,.25)] md:bottom-5 md:rounded-t-[64px]">
    <button onClick={dismiss} aria-label="Dismiss seasonal promotion" className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"><X className="h-4 w-4" /></button>
    <div className="flex items-center gap-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-brand-primary"><Gift className="h-6 w-6" /></div>
      <div className="min-w-0"><p className="text-[10px] font-semibold tracking-[.12em] text-emerald-100 uppercase">{promo.season || 'Seasonal offer'} · Limited time</p><h2 className="mt-1 text-lg leading-tight font-semibold tracking-[-.025em]">{promoBenefit(promo)}</h2><p className="mt-1 line-clamp-1 text-xs text-white/75">{promo.title} · {promoMinimum(promo)}</p></div>
    </div>
    <button onClick={claim} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-brand-accent transition hover:bg-emerald-50">Use {promo.code}<ArrowRight className="h-4 w-4" /></button>
  </aside>;
}
