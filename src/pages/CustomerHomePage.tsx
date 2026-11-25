import {
  ArrowRight,
  ChefHat,
  ChevronDown,
  Citrus,
  Clock,
  Flame,
  Heart,
  Leaf,
  MapPin,
  Plus,
  Salad,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Soup,
  Sparkles,
  Star,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressPickerModal } from '@/components/AddressPickerModal';
import { FlashSalePromo } from '@/components/FlashSalePromo';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { PromoArchBanner } from '@/components/PromoArchBanner';
import {
  CATEGORY_UI_META,
  CUSTOMER_FILTER_CATEGORIES,
  SERVICE_RADIUS_KM,
} from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import type { FoodCategory, MenuItem } from '@/types/domain';
import { formatIdr, getGreeting } from '@/utils/format';

function CategoryIcon({
  name,
  active,
}: {
  name: (typeof CATEGORY_UI_META)[FoodCategory]['iconName'];
  active?: boolean;
}) {
  const white = active ? 'text-white' : '';
  switch (name) {
    case 'utensils':
      return <Utensils className={`h-6 w-6 ${white || 'text-brand-primary'}`} />;
    case 'flame':
      return <Flame className={`h-6 w-6 ${white || 'text-orange-600'}`} />;
    case 'bowl':
      return <UtensilsCrossed className={`h-6 w-6 ${white || 'text-emerald-700'}`} />;
    case 'salad':
      return <Salad className={`h-6 w-6 ${white || 'text-green-600'}`} />;
    case 'soup':
      return <Soup className={`h-6 w-6 ${white || 'text-amber-700'}`} />;
    case 'citrus':
      return <Citrus className={`h-6 w-6 ${white || 'text-rose-600'}`} />;
    case 'sparkles':
      return <Sparkles className={`h-6 w-6 ${white || 'text-teal-700'}`} />;
    default:
      return <Leaf className={`h-6 w-6 ${white || 'text-brand-primary'}`} />;
  }
}

export function CustomerHomePage() {
  const navigate = useNavigate();
  const {
    user,
    fulfillmentMode,
    setFulfillmentMode,
    selectedAddress,
    restaurants,
    menuItems,
    favoriteRestaurantIds,
    toggleFavorite,
    addToCart,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [activeDish, setActiveDish] = useState<MenuItem | null>(null);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (selectedCategory && r.category !== selectedCategory) return false;
      if (!q) return true;
      const matchesRest =
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q);
      const matchesDish = menuItems.some(
        (m) => m.restaurantId === r.id && m.name.toLowerCase().includes(q)
      );
      return matchesRest || matchesDish;
    });
  }, [restaurants, menuItems, searchQuery, selectedCategory]);

  const popularMeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems
      .filter((m) => m.isAvailable)
      .filter((m) => (!selectedCategory ? true : m.category === selectedCategory))
      .filter((m) =>
        q
          ? m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
          : true
      )
      .slice(0, 6);
  }, [menuItems, selectedCategory, searchQuery]);

  const nearbySorted = useMemo(
    () => [...filteredRestaurants].sort((a, b) => a.distanceFromUmnKm - b.distanceFromUmnKm),
    [filteredRestaurants]
  );

  const firstName = user?.name?.split(' ')[0] ?? 'UMN Student';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-6 pb-28">
      {/* Top Mode Toggle & Location Selector matching Figma Image 5 */}
      <section className="flex flex-col items-center space-y-3 pt-1">
        <div
          role="tablist"
          aria-label="Fulfillment mode"
          className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-2xs ring-1 ring-brand-ink/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={fulfillmentMode === 'delivery'}
            onClick={() => setFulfillmentMode('delivery')}
            className={`rounded-full px-5 py-1.5 text-xs font-bold transition ${
              fulfillmentMode === 'delivery'
                ? 'bg-brand-ink text-white'
                : 'text-brand-ink hover:bg-brand-subtle'
            }`}
          >
            Delivery
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={fulfillmentMode === 'pickup'}
            onClick={() => setFulfillmentMode('pickup')}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-bold transition ${
              fulfillmentMode === 'pickup'
                ? 'bg-brand-ink text-white'
                : 'text-brand-ink hover:bg-brand-subtle'
            }`}
          >
            Pickup
            <span className="h-2 w-2 rounded-full bg-brand-dot" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setAddressModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-brand-ink transition hover:bg-brand-subtle"
        >
          <span>Now · {selectedAddress.label}</span>
          <ChevronDown className="h-4 w-4 text-neutral-600" />
        </button>
      </section>

      {/* Greeting + Search Bar matching Image 5 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-ink sm:text-2xl">
              {getGreeting()}, {firstName}
            </h1>
            <p className="text-xs text-neutral-500">
              Nutritious meals within {SERVICE_RADIUS_KM} km of UMN Gading Serpong · Sample kitchens
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1 text-[11px] font-semibold text-brand-accent">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
            Healthy-Only Policy
          </span>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2.5 rounded-full bg-brand-subtle px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-brand-ink" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search healthy bowls, warteg, grilled chicken..."
              className="w-full bg-transparent text-sm text-brand-ink placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/browse')}
            aria-label="Open full browse & filters"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-brand-ink transition hover:bg-neutral-200"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* Flash Sale Healthy Food Promo Showcase */}
      <FlashSalePromo onSelectDish={setActiveDish} />

      {/* Flagship Build Your Own Meal Spotlight */}
      <section aria-label="Build Your Own Healthy Warteg">
        <Link
          to="/build-meal"
          className="group flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-primary/20 bg-brand-cream p-5 transition hover:border-brand-primary hover:shadow-sm"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-white shadow-xs">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Signature Feature
                </span>
                <span className="text-xs font-semibold text-brand-accent">
                  Warteg Rakit Sehat UMN · 0.5 km
                </span>
              </div>
              <h2 className="mt-1 text-base font-extrabold text-brand-ink sm:text-lg">
                Build Your Own Healthy Warteg
              </h2>
              <p className="mt-0.5 text-xs text-neutral-600">
                Choose red rice or shirataki, lean grilled protein, fresh greens &amp; natural sambal with live macro tracking · From Rp 18.000
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-bold text-white transition group-hover:bg-brand-primary-hover">
            Start Building
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </section>

      {/* 4-Column Healthy Category Grid matching Image 5 */}
      <section aria-label="Healthy food categories">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brand-ink">Food Categories</h2>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-semibold text-brand-primary hover:underline"
            >
              Clear filter
            </button>
          )}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {CUSTOMER_FILTER_CATEGORIES.map((category) => {
            const meta = CATEGORY_UI_META[category];
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setSelectedCategory((prev) => (prev === category ? null : category))
                }
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <div
                  style={{ backgroundColor: active ? '#458A52' : meta.bgTint }}
                  className={`flex h-16 w-full items-center justify-center rounded-2xl transition ${
                    active ? 'ring-2 ring-brand-primary ring-offset-2' : 'hover:brightness-95'
                  }`}
                >
                  <CategoryIcon name={meta.iconName} active={active} />
                </div>
                <span
                  className={`text-[11px] leading-tight ${
                    active ? 'font-bold text-brand-primary' : 'font-medium text-brand-ink'
                  }`}
                >
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended Healthy Restaurants matching Image 5 large visual cards */}
      <section aria-label="Recommended healthy restaurants" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brand-ink sm:text-lg">
            Recommended Healthy Kitchens
          </h2>
          <Link
            to="/browse"
            className="text-xs font-bold text-brand-primary hover:underline"
          >
            See all
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRestaurants.map((restaurant) => {
            const isFav = favoriteRestaurantIds.includes(restaurant.id);
            return (
              <article
                key={restaurant.id}
                className="group overflow-hidden rounded-2xl border border-brand-ink/10 bg-white shadow-2xs transition hover:shadow-md"
              >
                <div className="relative h-44 w-full overflow-hidden bg-brand-cream">
                  <Link to={`/restaurants/${restaurant.id}`} className="block h-full w-full">
                    <img
                      src={restaurant.coverImageUrl}
                      alt={restaurant.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </Link>
                  {restaurant.promoTag && (
                    <span className="absolute top-3 left-3 rounded-full bg-brand-primary px-3 py-1 text-xs font-bold text-white shadow-xs">
                      {restaurant.promoTag}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleFavorite(restaurant.id)}
                    aria-label={isFav ? 'Remove from favorites' : 'Save restaurant'}
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs transition hover:bg-black/55"
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`}
                    />
                  </button>
                </div>

                <Link
                  to={`/restaurants/${restaurant.id}`}
                  className="block p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-brand-ink">
                        {restaurant.name}
                      </h3>
                      <p className="text-xs text-neutral-500">
                        {restaurant.category} · Sample Partner
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-bold text-brand-ink">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-primary" />
                      {restaurant.distanceFromUmnKm} km from UMN
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-primary" />
                      {restaurant.estimatedDeliveryMinutes} min
                    </span>
                    <span className="font-semibold text-brand-primary">
                      Fee {formatIdr(restaurant.deliveryFeeIdr)}
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Popular Healthy Meals */}
      <section aria-label="Popular healthy meals" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brand-ink sm:text-lg">
            Popular Healthy Meals Near UMN
          </h2>
          <span className="text-xs text-neutral-500">Macro-verified samples</span>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
          {popularMeals.map((item) => {
            const rest = restaurants.find((r) => r.id === item.restaurantId);
            return (
              <div
                key={item.id}
                className="flex w-64 shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-brand-ink/10 bg-white p-3 sm:w-auto"
              >
                <button
                  type="button"
                  onClick={() => setActiveDish(item)}
                  className="text-left"
                >
                  <div className="relative h-32 w-full overflow-hidden rounded-xl bg-brand-cream">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    {item.nutrition && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        {item.nutrition.calories} kcal · {item.nutrition.proteinGrams}g P
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-[11px] font-semibold text-brand-primary">
                    {rest?.name}
                  </p>
                  <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-brand-ink">
                    {item.name}
                  </h3>
                </button>

                <div className="mt-3 flex items-center justify-between pt-2">
                  <span className="text-sm font-extrabold text-brand-ink">
                    {formatIdr(item.priceIdr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = addToCart(item, 1);
                      if (res.needsSwitchConfirm) setActiveDish(item);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-primary-hover"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Nearby Restaurants compact list */}
      <section aria-label="Nearby restaurants sorted by distance" className="space-y-3">
        <h2 className="text-base font-bold text-brand-ink sm:text-lg">
          Closest to UMN Campus
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {nearbySorted.map((restaurant) => (
            <Link
              key={restaurant.id}
              to={`/restaurants/${restaurant.id}`}
              className="flex items-center gap-3.5 rounded-2xl border border-brand-ink/10 bg-white p-3 transition hover:bg-brand-cream/40"
            >
              <img
                src={restaurant.coverImageUrl}
                alt={restaurant.name}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-brand-ink">
                    {restaurant.name}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-ink">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {restaurant.rating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-neutral-500">
                  {restaurant.category} · Min {formatIdr(restaurant.minimumOrderIdr)}
                </p>
                <div className="mt-2 flex items-center gap-3 text-[11px] font-medium text-brand-primary">
                  <span>{restaurant.distanceFromUmnKm} km away</span>
                  <span>•</span>
                  <span>{restaurant.estimatedDeliveryMinutes} mins</span>
                  <span>•</span>
                  <span>{restaurant.isOpen ? 'Open now' : 'Closed'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Curved green promo banner matching Figma UI Kit Image 5 & 6 */}
      <PromoArchBanner />

      <AddressPickerModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
      />

      <FoodDetailModal
        item={activeDish}
        restaurantName={
          activeDish
            ? restaurants.find((r) => r.id === activeDish.restaurantId)?.name
            : undefined
        }
        onClose={() => setActiveDish(null)}
      />
    </div>
  );
}
