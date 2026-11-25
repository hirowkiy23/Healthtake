import { Minus, Plus, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { MenuItem } from '@/types/domain';
import { formatIdr } from '@/utils/format';

interface FoodDetailModalProps {
  item: MenuItem | null;
  restaurantName?: string;
  onClose: () => void;
}

export function FoodDetailModal({
  item,
  restaurantName,
  onClose,
}: FoodDetailModalProps) {
  const { addToCart } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [switchConfirm, setSwitchConfirm] = useState<string | null>(null);

  if (!item) return null;

  const handleAdd = (replaceExisting = false) => {
    const res = addToCart(item, quantity, notes.trim() || undefined, replaceExisting);
    if (res.needsSwitchConfirm) {
      setSwitchConfirm(res.existingRestaurantName ?? 'another kitchen');
      return;
    }
    if (res.ok) {
      setQuantity(1);
      setNotes('');
      setSwitchConfirm(null);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close food details"
          className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-ink shadow-sm transition hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative h-56 w-full bg-brand-cream sm:h-64">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-500">
              Healthy Meal Photo
            </div>
          )}
          <span className="absolute bottom-3 left-4 inline-flex items-center gap-1 rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white shadow-xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            {item.category}
          </span>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            {restaurantName && (
              <p className="text-xs font-semibold text-brand-primary">
                {restaurantName}
              </p>
            )}
            <div className="mt-1 flex items-start justify-between gap-3">
              <h2 className="text-xl font-bold text-brand-ink">{item.name}</h2>
              <div className="shrink-0 text-right">
                <span className="block text-lg font-extrabold text-brand-primary">
                  {formatIdr(item.priceIdr)}
                </span>
                {item.originalPriceIdr && item.discountPercent && (
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      -{item.discountPercent}%
                    </span>
                    <span className="text-xs text-neutral-400 line-through">
                      {formatIdr(item.originalPriceIdr)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {item.description}
            </p>
            {item.tags && item.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-semibold text-brand-accent"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {item.nutrition && (
            <div className="rounded-2xl border border-brand-ink/10 bg-brand-surface p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Nutrition Per Serving
              </p>
              <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <div className="text-base font-extrabold text-brand-ink">
                    {item.nutrition.calories}
                  </div>
                  <div className="text-[11px] text-neutral-500">kcal</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <div className="text-base font-extrabold text-brand-primary">
                    {item.nutrition.proteinGrams}g
                  </div>
                  <div className="text-[11px] text-neutral-500">Protein</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <div className="text-base font-extrabold text-brand-ink">
                    {item.nutrition.carbsGrams}g
                  </div>
                  <div className="text-[11px] text-neutral-500">Carbs</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 shadow-2xs">
                  <div className="text-base font-extrabold text-brand-ink">
                    {item.nutrition.fatGrams}g
                  </div>
                  <div className="text-[11px] text-neutral-500">Fat</div>
                </div>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="dish-notes"
              className="block text-xs font-semibold text-brand-ink"
            >
              Special instructions (optional)
            </label>
            <input
              id="dish-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Less dressing, extra chili on side"
              className="mt-1.5 w-full rounded-xl bg-brand-subtle px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
          </div>

          {switchConfirm && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <p className="font-semibold">
                Start a new cart from this kitchen?
              </p>
              <p className="mt-0.5 text-amber-800">
                Your cart currently has items from {switchConfirm}. Replace it with{' '}
                {item.name}?
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="rounded-full bg-brand-primary px-3.5 py-1.5 font-semibold text-white hover:bg-brand-primary-hover"
                >
                  Replace Cart
                </button>
                <button
                  type="button"
                  onClick={() => setSwitchConfirm(null)}
                  className="rounded-full bg-white px-3.5 py-1.5 font-semibold text-brand-ink"
                >
                  Keep Existing
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center rounded-full bg-brand-subtle p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs transition hover:bg-neutral-100"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center text-sm font-semibold text-brand-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs transition hover:bg-neutral-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!item.isAvailable}
              onClick={() => handleAdd(false)}
              className="flex-1 rounded-full bg-brand-primary px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {item.isAvailable
                ? `Add to Cart · ${formatIdr(item.priceIdr * quantity)}`
                : 'Currently Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
