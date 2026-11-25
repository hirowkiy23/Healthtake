import { useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import {
  Bike,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  User,
} from 'lucide-react';
import {
  ALLOWED_CATEGORIES,
  ORDER_STATUS_LABELS,
  SERVICE_RADIUS_KM,
  UMN_LOCATION,
} from '@/constants/serviceArea';
import {
  SAMPLE_DRIVER,
  SAMPLE_MENU_ITEMS,
  SAMPLE_ORDERS,
  SAMPLE_RESTAURANTS,
} from '@/data/sampleData';
import { isSupabaseConfigured } from '@/lib/supabase';
import { ORDER_STATUS_FLOW, type FoodCategory } from '@/types/domain';

function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function CustomerHomeView() {
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'All'>('All');

  const visibleRestaurants =
    selectedCategory === 'All'
      ? SAMPLE_RESTAURANTS
      : SAMPLE_RESTAURANTS.filter((r) => r.category === selectedCategory);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-brand-accent p-6 text-brand-surface shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-cream/90">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
            <MapPin className="h-3.5 w-3.5" />
            Within {SERVICE_RADIUS_KM} km of {UMN_LOCATION.shortName}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Curated Healthy Kitchens
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
          Nutritious meals around UMN, delivered fast.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-cream/85 sm:text-base">
          Healthtake connects students and residents in Gading Serpong with balanced Indonesian
          home cooking, grilled proteins, rice bowls, and fresh whole foods—never fast-food chains.
        </p>
      </section>

      <section aria-label="Allowed food categories">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-brand-ink">Healthy Categories</h2>
          <span className="text-xs text-brand-ink/60">Sample catalog</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              selectedCategory === 'All'
                ? 'bg-brand-primary text-white'
                : 'bg-brand-cream text-brand-ink hover:bg-brand-cream/80'
            }`}
          >
            All
          </button>
          {ALLOWED_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedCategory === category
                  ? 'bg-brand-primary text-white'
                  : 'bg-brand-cream text-brand-ink hover:bg-brand-cream/80'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="Nearby sample healthy restaurants" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-brand-ink">
            Nearby Healthy Restaurants (Sample Data)
          </h2>
          <span className="text-xs text-brand-ink/60">
            {visibleRestaurants.length} shown
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRestaurants.map((restaurant) => {
            const sampleItems = SAMPLE_MENU_ITEMS.filter(
              (item) => item.restaurantId === restaurant.id
            );
            return (
              <article
                key={restaurant.id}
                className="flex flex-col justify-between rounded-2xl border border-brand-ink/10 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-semibold text-brand-accent">
                      {restaurant.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-brand-ink">{restaurant.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-brand-ink/70">
                    {restaurant.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-brand-ink/10 pt-3">
                    {sampleItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3 text-xs">
                        <div>
                          <p className="font-medium text-brand-ink">{item.name}</p>
                          {item.nutrition && (
                            <p className="text-[11px] text-brand-ink/60">
                              {item.nutrition.calories} kcal · {item.nutrition.proteinGrams}g protein
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 font-semibold text-brand-primary">
                          {formatIdr(item.priceIdr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-brand-ink/10 pt-3 text-xs text-brand-ink/70">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-brand-primary" />
                    {restaurant.distanceFromUmnKm} km from UMN
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-brand-primary" />
                    ~{restaurant.estimatedDeliveryMinutes} min
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function RestaurantDashboardView() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-brand-ink/10 bg-brand-cream p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
              Restaurant Partner Starter
            </p>
            <h1 className="mt-1 text-2xl font-bold text-brand-ink">
              Kitchen Order & Menu Workspace
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-accent">
            <Sparkles className="h-3.5 w-3.5 text-brand-primary" />
            Healthy Policy Verified
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-brand-ink">
            <ShoppingBag className="h-4 w-4 text-brand-primary" />
            Incoming & Active Sample Orders
          </h2>
          <div className="mt-4 space-y-3">
            {SAMPLE_ORDERS.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-brand-ink/10 bg-brand-surface p-4 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-brand-ink">#{order.id}</span>
                  <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-xs font-semibold text-brand-accent">
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-ink/70">
                  {order.restaurantName} · {order.customerName}
                </p>
                <p className="mt-2 text-xs font-medium text-brand-primary">
                  Total: {formatIdr(order.totalIdr)} ({order.paymentMethod})
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-brand-ink">
            <CheckCircle2 className="h-4 w-4 text-brand-primary" />
            Supported Order Status Flow
          </h2>
          <ol className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {ORDER_STATUS_FLOW.map((status, idx) => (
              <li
                key={status}
                className="flex items-center gap-2 rounded-lg bg-brand-cream/70 px-3 py-2 font-medium text-brand-ink"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-primary text-[10px] font-bold text-white">
                  {idx + 1}
                </span>
                {ORDER_STATUS_LABELS[status]}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function DriverDashboardView() {
  const [isOnline, setIsOnline] = useState(SAMPLE_DRIVER.isOnline);
  const availableDelivery = SAMPLE_ORDERS.find((o) => o.status === 'finding_driver');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-ink/10 bg-brand-cream p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
            Driver Starter
          </p>
          <h1 className="mt-1 text-2xl font-bold text-brand-ink">{SAMPLE_DRIVER.name}</h1>
          <p className="mt-1 text-xs text-brand-ink/70">
            {SAMPLE_DRIVER.vehicle} · {SAMPLE_DRIVER.plateNumber}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOnline((prev) => !prev)}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            isOnline
              ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
              : 'bg-brand-ink/10 text-brand-ink hover:bg-brand-ink/20'
          }`}
        >
          {isOnline ? 'Status: Online' : 'Status: Offline'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <p className="text-xs font-medium text-brand-ink/60">Completed Today (Sample)</p>
          <p className="mt-1 text-2xl font-bold text-brand-ink">
            {SAMPLE_DRIVER.completedDeliveries} deliveries
          </p>
        </div>
        <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
          <p className="text-xs font-medium text-brand-ink/60">Earnings Today (Sample)</p>
          <p className="mt-1 text-2xl font-bold text-brand-primary">
            {formatIdr(SAMPLE_DRIVER.earningsTodayIdr)}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h2 className="text-base font-semibold text-brand-ink">Available Delivery Request</h2>
        {isOnline && availableDelivery ? (
          <div className="mt-3 rounded-xl bg-brand-surface p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-brand-ink">
                Order #{availableDelivery.id}
              </span>
              <span className="text-xs font-semibold text-brand-primary">
                Fee: {formatIdr(availableDelivery.deliveryFeeIdr)}
              </span>
            </div>
            <p className="mt-1 text-xs text-brand-ink/70">
              Pickup: {availableDelivery.restaurantName}
            </p>
            <p className="mt-0.5 text-xs text-brand-ink/70">
              Drop-off: {availableDelivery.deliveryAddress}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-brand-ink/65">
            {isOnline
              ? 'No pending driver requests right now.'
              : 'Toggle status to Online to receive nearby UMN delivery requests.'}
          </p>
        )}
      </section>
    </div>
  );
}

export default function App() {
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? 'bg-brand-primary text-white'
        : 'text-brand-ink/80 hover:bg-brand-cream hover:text-brand-ink'
    }`;

  return (
    <div className="min-h-screen bg-brand-surface text-brand-ink">
      <header className="sticky top-0 z-10 border-b border-brand-ink/10 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-brand-accent">
                Healthtake
              </span>
              <p className="text-[11px] text-brand-ink/60">UMN Gading Serpong · 1–2 km</p>
            </div>
          </div>

          <nav aria-label="Role switcher" className="flex items-center gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              <User className="h-3.5 w-3.5" />
              Customer
            </NavLink>
            <NavLink to="/restaurant" className={navLinkClass}>
              <Store className="h-3.5 w-3.5" />
              Partner
            </NavLink>
            <NavLink to="/driver" className={navLinkClass}>
              <Bike className="h-3.5 w-3.5" />
              Driver
            </NavLink>
          </nav>

          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              isSupabaseConfigured
                ? 'bg-emerald-100 text-brand-accent'
                : 'bg-brand-cream text-brand-ink/75'
            }`}
          >
            {isSupabaseConfigured ? 'Supabase Connected' : 'Sample Data Mode'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Routes>
          <Route path="/" element={<CustomerHomeView />} />
          <Route path="/restaurant" element={<RestaurantDashboardView />} />
          <Route path="/driver" element={<DriverDashboardView />} />
        </Routes>
      </main>
    </div>
  );
}
