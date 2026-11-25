import { ArrowRight, Bike, Clock, Leaf, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { SAMPLE_MENU_ITEMS } from '@/data/sampleData';
import type { MenuItem } from '@/types/domain';
import { formatIdr } from '@/utils/format';

interface FlashSalePromoProps {
  onSelectDish: (item: MenuItem) => void;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(' : ');
}

export function FlashSalePromo({ onSelectDish }: FlashSalePromoProps) {
  const { menuItems, restaurants } = useApp();
  const [secondsLeft, setSecondsLeft] = useState(3 * 3600 + 27 * 60 + 24);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 3 * 3600 + 27 * 60 + 24));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const promoItems = useMemo(() => {
    const activePromos = menuItems.filter(
      (m) => m.isAvailable && m.discountPercent && m.originalPriceIdr
    );
    const source =
      activePromos.length > 0
        ? activePromos
        : SAMPLE_MENU_ITEMS.filter(
            (m) => m.isAvailable && m.discountPercent && m.originalPriceIdr
          );
    return [...source].sort(
      (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
    );
  }, [menuItems]);

  if (promoItems.length === 0) return null;

  const maxDiscount = Math.max(
    ...promoItems.map((item) => item.discountPercent ?? 0)
  );

  return (
    <section aria-label="Healthy Flash Sale promos" className="space-y-3">
      {/* Top dashed section header matching reference screenshot */}
      <div className="flex items-center gap-3 px-1">
        <div className="h-px flex-1 border-t border-dashed border-neutral-300" />
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
          <Leaf className="h-4 w-4 text-brand-primary" />
          Limited-time healthy promos!
        </span>
        <div className="h-px flex-1 border-t border-dashed border-neutral-300" />
      </div>

      {/* Rich dark-green Flash Sale banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-accent via-brand-primary to-[#2e7d32] p-4 shadow-sm sm:p-5">
        <div className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-white/10 blur-xl" />

        {/* Banner Header */}
        <div className="relative flex items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                <Zap className="h-5 w-5 fill-amber-300 text-amber-300" />
                Flash Sale
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-rose-600 shadow-2xs tabular-nums">
                <Clock className="h-3.5 w-3.5 fill-rose-600 text-white" />
                {formatCountdown(secondsLeft)}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-white/90 sm:text-sm">
              Discounts up to {maxDiscount}% off · {promoItems.length} healthy menus on sale!
            </p>
          </div>

          <Link
            to="/browse"
            aria-label="Browse all healthy promos"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-primary shadow-sm transition hover:scale-105"
          >
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>

        {/* Horizontal Promo Menu Cards */}
        <div className="no-scrollbar relative mt-4 flex gap-3 overflow-x-auto pb-1">
          {promoItems.map((item) => {
            const restaurant = restaurants.find((r) => r.id === item.restaurantId);
            const etaMin = restaurant ? Math.max(10, restaurant.estimatedDeliveryMinutes - 5) : 15;
            const etaMax = restaurant ? restaurant.estimatedDeliveryMinutes : 25;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectDish(item)}
                className="flex w-44 shrink-0 flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-sm sm:w-48"
              >
                <div className="relative h-28 w-full bg-brand-cream">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-xs">
                    -{item.discountPercent}%
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-neutral-600">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-primary text-[9px] font-extrabold text-white">
                        H
                      </span>
                      <span>•</span>
                      <Bike className="h-3 w-3 text-neutral-500" />
                      <span>
                        {etaMin}-{etaMax} min
                      </span>
                    </div>

                    <p className="mt-1 truncate text-[11px] font-medium text-neutral-500">
                      {restaurant?.name ?? 'UMN Healthy Kitchen'}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-brand-ink sm:text-sm">
                      {item.name}
                    </h3>
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-sm font-semibold text-rose-600">
                      {formatIdr(item.priceIdr)}
                    </span>
                    {item.originalPriceIdr && (
                      <span className="text-[11px] text-neutral-400 line-through">
                        {formatIdr(item.originalPriceIdr)}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
