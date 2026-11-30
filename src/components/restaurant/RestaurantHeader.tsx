import { LogOut, ShieldCheck, Store } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { RestaurantProfile } from '@/data/restaurantDashboardData';

interface RestaurantHeaderProps {
  restaurant: RestaurantProfile;
  isKitchenOpen: boolean;
  onToggleKitchen: () => void;
  onLogout: () => void;
}

export function RestaurantHeader({
  restaurant,
  isKitchenOpen,
  onToggleKitchen,
  onLogout,
}: RestaurantHeaderProps) {
  return (
    <>
      {/* Top sticky bar */}
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1100px] items-center gap-3 px-5">
          <BrandLogo />
          <span className="hidden text-xs font-medium text-neutral-500 sm:inline">
            Restaurant workspace
          </span>
          <div className="flex-1" />
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        </div>
      </header>

      {/* Store banner with Kitchen Open/Closed toggle */}
      <div className="mx-auto max-w-[1100px] px-5">
        <section className="mt-6 mb-4 flex flex-wrap items-center gap-4 rounded-[20px] bg-brand-subtle p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-white">
            <Store className="h-6 w-6" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-brand-primary">
              Restaurant Partner Dashboard
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-[-0.02em] text-brand-ink sm:text-[22px]">
                {restaurant.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-brand-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                Healthy Verified
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleKitchen}
            className={`rounded-full px-4 py-2.5 text-xs font-semibold transition ${
              isKitchenOpen
                ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
                : 'bg-brand-ink text-white hover:bg-neutral-800'
            }`}
          >
            Kitchen: {isKitchenOpen ? 'Open' : 'Closed'}
          </button>
        </section>
      </div>
    </>
  );
}
