import {
  Bike,
  Heart,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressPickerModal } from '@/components/AddressPickerModal';
import { useApp } from '@/context/AppContext';
import { getInitials } from '@/utils/format';

export function AccountPage() {
  const navigate = useNavigate();
  const {
    user,
    savedAddresses,
    selectedAddress,
    selectAddress,
    removeSavedAddress,
    restaurants,
    favoriteRestaurantIds,
    orders,
    switchDemoRole,
    logout,
    resetDemoData,
  } = useApp();

  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const favoriteRestaurants = restaurants.filter((r) =>
    favoriteRestaurantIds.includes(r.id)
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* User Profile Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-ink/10 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary text-xl font-extrabold text-white">
            {getInitials(user?.name ?? 'UMN Student')}
          </div>
          <div>
            <h1 className="text-xl font-bold text-brand-ink">
              {user?.name ?? 'Guest Student'}
            </h1>
            <p className="text-xs text-neutral-500">
              {user?.email ?? 'Not signed in'} · {user?.phone ?? 'UMN Gading Serpong'}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
              <ShieldCheck className="h-3 w-3 text-brand-primary" />
              UMN Healthy Campus Member
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/splash"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-subtle px-4 py-2 text-xs font-bold text-brand-ink hover:bg-neutral-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-primary" />
            Replay Splash &amp; Intro
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/auth');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-subtle px-4 py-2 text-xs font-bold text-brand-ink hover:bg-neutral-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Switch / Sign Out
          </button>
        </div>
      </section>

      {/* Role Dashboards */}
      <section className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            switchDemoRole('restaurant_partner');
            navigate('/partner');
          }}
          className="flex items-center justify-between rounded-2xl border border-brand-ink/10 bg-white p-5 text-left transition hover:border-brand-primary hover:shadow-xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream text-brand-primary">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-brand-ink">
                Restaurant Partner Dashboard
              </h2>
              <p className="text-xs text-neutral-500">
                Manage incoming orders, food menus &amp; sales
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-brand-primary">Open →</span>
        </button>

        <button
          type="button"
          onClick={() => {
            switchDemoRole('driver');
            navigate('/driver');
          }}
          className="flex items-center justify-between rounded-2xl border border-brand-ink/10 bg-white p-5 text-left transition hover:border-brand-primary hover:shadow-xs"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream text-brand-primary">
              <Bike className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-brand-ink">
                Driver Dashboard
              </h2>
              <p className="text-xs text-neutral-500">
                Go online, accept UMN deliveries &amp; track earnings
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-brand-primary">Open →</span>
        </button>
      </section>

      {/* Saved UMN Addresses */}
      <section className="rounded-3xl border border-brand-ink/10 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-brand-ink">
              Saved UMN-Area Addresses
            </h2>
            <p className="text-xs text-neutral-500">
              All saved pins stay within the 1–2 km UMN Gading Serpong zone
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddressModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-3.5 py-1.5 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {savedAddresses.map((addr) => {
            const active = addr.id === selectedAddress.id;
            return (
              <div
                key={addr.id}
                className={`flex items-start justify-between gap-2 rounded-2xl border p-3.5 ${
                  active
                    ? 'border-brand-primary bg-brand-primary/5'
                    : 'border-brand-ink/10 bg-brand-surface'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectAddress(addr.id)}
                  className="flex flex-1 items-start gap-2 text-left"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
                  <div>
                    <p className="text-xs font-bold text-brand-ink">
                      {addr.label} {active && '· Active'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {addr.address}
                    </p>
                  </div>
                </button>
                {savedAddresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSavedAddress(addr.id)}
                    aria-label={`Remove ${addr.label}`}
                    className="text-neutral-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Favorites & Order History summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-brand-ink/10 bg-white p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
            <Heart className="h-4 w-4 text-rose-500" />
            Saved Healthy Kitchens ({favoriteRestaurants.length})
          </h2>
          {favoriteRestaurants.length === 0 ? (
            <p className="mt-2 text-xs text-neutral-500">
              Tap the heart icon on any kitchen to save it here.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {favoriteRestaurants.map((r) => (
                <Link
                  key={r.id}
                  to={`/restaurants/${r.id}`}
                  className="flex items-center gap-3 rounded-xl bg-brand-surface p-2.5 hover:bg-brand-cream/60"
                >
                  <img
                    src={r.coverImageUrl}
                    alt={r.name}
                    className="h-11 w-11 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-brand-ink">{r.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {r.category} · {r.distanceFromUmnKm} km
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col justify-between rounded-3xl border border-brand-ink/10 bg-white p-5">
          <div>
            <h2 className="text-base font-bold text-brand-ink">
              Order History &amp; Demo Controls
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              You have {orders.length} recorded sample/live orders in this session.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/orders"
              className="rounded-full bg-brand-primary px-4 py-2 text-xs font-bold text-white"
            >
              View All Orders
            </Link>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-subtle px-4 py-2 text-xs font-bold text-brand-ink hover:bg-neutral-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Data
            </button>
          </div>
        </section>
      </div>

      <AddressPickerModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
      />
    </div>
  );
}
