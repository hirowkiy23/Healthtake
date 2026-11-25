import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Clock,
  Heart,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { useApp } from '@/context/AppContext';
import type { MenuItem } from '@/types/domain';
import { formatIdr } from '@/utils/format';

export function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    restaurants,
    menuItems,
    reviews,
    favoriteRestaurantIds,
    toggleFavorite,
    addToCart,
    cartCount,
    cartSubtotalIdr,
    cartRestaurant,
  } = useApp();

  const restaurant = restaurants.find((r) => r.id === id);
  const restaurantItems = useMemo(
    () => menuItems.filter((m) => m.restaurantId === id),
    [menuItems, id]
  );
  const restaurantReviews = useMemo(
    () => reviews.filter((rev) => rev.restaurantId === id),
    [reviews, id]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(restaurantItems.map((m) => m.category)));
    return ['All', ...unique] as const;
  }, [restaurantItems]);

  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  if (!restaurant) {
    return (
      <div className="rounded-2xl bg-brand-subtle p-10 text-center shadow-2xs">
        <h1 className="text-xl font-bold text-brand-ink">Kitchen not found</h1>
        <Link
          to="/browse"
          className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
        >
          Back to Browse
        </Link>
      </div>
    );
  }

  const isFav = favoriteRestaurantIds.includes(restaurant.id);
  const visibleItems =
    selectedCat === 'All'
      ? restaurantItems
      : restaurantItems.filter((item) => item.category === selectedCat);

  return (
    <div className="space-y-6">
      {/* Cover Header */}
      <div className="relative overflow-hidden rounded-2xl bg-brand-subtle">
        <div className="relative h-56 w-full bg-brand-cream sm:h-72">
          <img
            src={restaurant.coverImageUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-ink shadow-sm transition hover:bg-brand-subtle"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(restaurant.id)}
            aria-label="Favorite restaurant"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-ink shadow-sm transition hover:bg-brand-subtle"
          >
            <Heart
              className={`h-5 w-5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`}
            />
          </button>

          <div className="absolute right-4 bottom-4 left-4 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-primary px-3 py-0.5 text-xs font-semibold">
                {restaurant.category}
              </span>
              {restaurant.promoTag && (
                <span className="rounded-full bg-white/90 px-3 py-0.5 text-xs font-semibold text-brand-accent">
                  {restaurant.promoTag}
                </span>
              )}
              <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] font-medium">
                Sample Partner
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-.03em] sm:text-3xl">
              {restaurant.name}
            </h1>
          </div>
        </div>

        <div className="space-y-3 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-neutral-600">
            {restaurant.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 border-t border-brand-ink/10 pt-3 text-xs font-medium text-neutral-700">
            <span className="inline-flex items-center gap-1 font-bold text-brand-ink">
              <Star className="h-4 w-4 fill-black text-black" />
              {restaurant.rating.toFixed(1)} ({restaurant.reviewCount} reviews)
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-brand-primary" />
              {restaurant.distanceFromUmnKm} km from UMN
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4 text-brand-primary" />
              ~{restaurant.estimatedDeliveryMinutes} mins
            </span>
            <span>Min. order {formatIdr(restaurant.minimumOrderIdr)}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-brand-primary">
              <ShieldCheck className="h-4 w-4" />
              Verified Healthy Menu
            </span>
          </div>
        </div>
      </div>

      {restaurant.supportsMealBuilder && (
        <Link
          to="/build-meal"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-primary p-4 text-white shadow-sm transition hover:bg-brand-primary-hover"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                Build Your Own Custom Plate
              </p>
              <p className="text-xs text-white/90">
                Mix bases, lean proteins, veggies &amp; sambal with real-time calorie &amp; macro counts
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-primary">
            Open Builder
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {/* Category tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCat === cat
                ? 'bg-brand-ink text-white'
                : 'bg-brand-subtle text-brand-ink hover:bg-neutral-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Menu items grid */}
      <section aria-label="Restaurant menu" className="grid gap-4 md:grid-cols-2">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className={`flex gap-3.5 rounded-2xl bg-brand-subtle p-3.5 transition ${
              item.isAvailable ? 'hover:shadow-sm' : 'opacity-65'
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedDish(item)}
              className="flex min-w-0 flex-1 flex-col justify-between text-left"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-brand-primary">
                    {item.category}
                  </span>
                  {!item.isAvailable && (
                    <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-bold text-neutral-700">
                      Sold Out
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-sm font-semibold text-brand-ink sm:text-base">
                  {item.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-neutral-500">
                  {item.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-brand-ink">
                  {formatIdr(item.priceIdr)}
                </span>
                {item.nutrition && (
                  <span className="rounded-full bg-brand-cream px-2 py-0.5 text-[11px] font-semibold text-brand-accent">
                    {item.nutrition.calories} kcal · {item.nutrition.proteinGrams}g P
                  </span>
                )}
              </div>
            </button>

            <div className="relative h-28 w-28 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedDish(item)}
                className="h-full w-full overflow-hidden rounded-xl bg-brand-cream"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
              {item.isAvailable && (
                <button
                  type="button"
                  onClick={() => {
                    const res = addToCart(item, 1);
                    if (res.needsSwitchConfirm) setSelectedDish(item);
                  }}
                  aria-label={`Quick add ${item.name}`}
                  className="absolute -right-1.5 -bottom-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary text-white shadow-sm transition hover:bg-brand-primary-hover"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Customer Reviews */}
      <section className="rounded-2xl bg-brand-subtle p-5">
        <h2 className="text-base font-semibold tracking-[-.015em] text-brand-ink">
          Customer Reviews ({restaurantReviews.length})
        </h2>
        {restaurantReviews.length === 0 ? (
          <p className="mt-2 text-xs text-neutral-500">
            No reviews yet. Complete a sample order to submit a rating!
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {restaurantReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl bg-brand-surface p-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-brand-ink">{rev.authorName}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-black text-black" />
                    {rev.rating}.0 · <span className="font-normal text-neutral-400">{rev.createdAt}</span>
                  </span>
                </div>
                <p className="mt-1 text-neutral-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Floating Cart Bar when cart has items */}
      {cartCount > 0 && (
        <div className="sticky bottom-16 z-20 md:bottom-4">
          <Link
            to="/cart"
            className="mx-auto flex max-w-md items-center justify-between rounded-full bg-brand-primary px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-brand-primary-hover"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              {cartCount} item{cartCount > 1 ? 's' : ''} · {cartRestaurant?.name}
            </span>
            <span>{formatIdr(cartSubtotalIdr)} →</span>
          </Link>
        </div>
      )}

      <FoodDetailModal
        item={selectedDish}
        restaurantName={restaurant.name}
        onClose={() => setSelectedDish(null)}
      />
    </div>
  );
}
