import { Check, Clock, Heart, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CUSTOMER_FILTER_CATEGORIES, SERVICE_RADIUS_KM } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import type { FoodCategory, Restaurant } from '@/types/domain';
import { formatIdr } from '@/utils/format';

type SortOption = 'nearest' | 'fastest' | 'rating' | 'min_order';

function normalizeScore(value: number, min: number, max: number, invert = false): number {
  if (max === min) return 0;
  const ratio = (value - min) / (max - min);
  return invert ? 1 - ratio : ratio;
}

function compositeScore(
  restaurant: Restaurant,
  all: Restaurant[],
  filters: SortOption[]
): number {
  if (filters.length === 0) return 0;
  const distances = all.map((r) => r.distanceFromUmnKm);
  const etas = all.map((r) => r.estimatedDeliveryMinutes);
  const ratings = all.map((r) => r.rating);
  const minOrders = all.map((r) => r.minimumOrderIdr);

  let total = 0;
  for (const filter of filters) {
    if (filter === 'nearest') {
      total += normalizeScore(
        restaurant.distanceFromUmnKm,
        Math.min(...distances),
        Math.max(...distances)
      );
    } else if (filter === 'fastest') {
      total += normalizeScore(
        restaurant.estimatedDeliveryMinutes,
        Math.min(...etas),
        Math.max(...etas)
      );
    } else if (filter === 'rating') {
      total += normalizeScore(
        restaurant.rating,
        Math.min(...ratings),
        Math.max(...ratings),
        true
      );
    } else if (filter === 'min_order') {
      total += normalizeScore(
        restaurant.minimumOrderIdr,
        Math.min(...minOrders),
        Math.max(...minOrders)
      );
    }
  }
  return total / filters.length;
}

export function BrowsePage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') as FoodCategory | null;
  const initialQuery = searchParams.get('q') ?? '';

  const { restaurants, menuItems, favoriteRestaurantIds, toggleFavorite } = useApp();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'All'>(
    initialCategory && CUSTOMER_FILTER_CATEGORIES.includes(initialCategory)
      ? initialCategory
      : 'All'
  );
  const [activeFilters, setActiveFilters] = useState<SortOption[]>(['nearest']);

  const toggleSortFilter = (opt: SortOption) => {
    setActiveFilters((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const visibleRestaurants = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = restaurants.filter((r) => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (!q) return true;
      const matchRest =
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      const matchMenu = menuItems.some(
        (m) =>
          m.restaurantId === r.id &&
          (m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
      );
      return matchRest || matchMenu;
    });

    if (activeFilters.length === 0) return list;
    return [...list].sort(
      (a, b) =>
        compositeScore(a, list, activeFilters) -
        compositeScore(b, list, activeFilters)
    );
  }, [restaurants, menuItems, query, selectedCategory, activeFilters]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">
            Browse Healthy Kitchens
          </h1>
          <p className="text-xs text-neutral-500">
            Curated healthy restaurants within {SERVICE_RADIUS_KM} km of UMN Gading Serpong (Sample Data)
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1.5 text-xs font-semibold text-brand-accent">
          <ShieldCheck className="h-4 w-4 text-brand-primary" />
          No fast-food chains or high-sugar junk food
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2.5 rounded-full bg-brand-subtle px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-brand-ink" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search kitchen name, dish, or ingredient..."
          className="w-full bg-transparent text-sm text-brand-ink placeholder:text-neutral-500 focus:outline-none"
        />
      </div>

      {/* Category pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
            selectedCategory === 'All'
              ? 'bg-brand-primary text-white'
              : 'bg-brand-subtle text-brand-ink hover:bg-neutral-200'
          }`}
        >
          All Categories
        </button>
        {CUSTOMER_FILTER_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedCategory === category
                ? 'bg-brand-primary text-white'
                : 'bg-brand-subtle text-brand-ink hover:bg-neutral-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Multi-select sort/filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-ink/10 pb-3">
        <span className="text-xs font-semibold text-neutral-500">
          Showing {visibleRestaurants.length} sample kitchens
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'nearest', label: 'Nearest' },
              { id: 'fastest', label: 'Fastest' },
              { id: 'rating', label: 'Top Rated' },
              { id: 'min_order', label: 'Lowest Min. Order' },
            ] as const
          ).map((opt) => {
            const selected = activeFilters.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleSortFilter(opt.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selected
                    ? 'bg-brand-ink text-white'
                    : 'bg-white text-neutral-600 ring-1 ring-brand-ink/10 hover:bg-brand-subtle'
                }`}
              >
                {selected && <Check className="h-3 w-3" />}
                {opt.label}
              </button>
            );
          })}
          {activeFilters.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveFilters([])}
              className="px-2 py-1 text-xs font-bold text-brand-primary hover:underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Restaurant cards */}
      {visibleRestaurants.length === 0 ? (
        <div className="rounded-3xl border border-brand-ink/10 bg-white p-10 text-center">
          <p className="text-base font-bold text-brand-ink">
            No matching healthy kitchens found
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Try clearing your search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
              setActiveFilters(['nearest']);
            }}
            className="mt-4 rounded-full bg-brand-primary px-5 py-2 text-xs font-bold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRestaurants.map((restaurant) => {
            const isFav = favoriteRestaurantIds.includes(restaurant.id);
            return (
              <article
                key={restaurant.id}
                className="overflow-hidden rounded-2xl border border-brand-ink/10 bg-white shadow-2xs transition hover:shadow-md"
              >
                <div className="relative h-44 bg-brand-cream">
                  <Link to={`/restaurants/${restaurant.id}`} className="block h-full w-full">
                    <img
                      src={restaurant.coverImageUrl}
                      alt={restaurant.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  {restaurant.promoTag && (
                    <span className="absolute top-3 left-3 rounded-full bg-brand-primary px-3 py-1 text-xs font-bold text-white">
                      {restaurant.promoTag}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleFavorite(restaurant.id)}
                    aria-label="Toggle favorite"
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs"
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`}
                    />
                  </button>
                </div>

                <Link to={`/restaurants/${restaurant.id}`} className="block p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-brand-ink">
                        {restaurant.name}
                      </h2>
                      <p className="text-xs font-medium text-brand-primary">
                        {restaurant.category}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-bold">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-neutral-600">
                    {restaurant.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-ink/10 pt-3 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-primary" />
                      {restaurant.distanceFromUmnKm} km
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-primary" />
                      ~{restaurant.estimatedDeliveryMinutes} min
                    </span>
                    <span className="font-semibold text-brand-ink">
                      Min {formatIdr(restaurant.minimumOrderIdr)}
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
