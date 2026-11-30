import { ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import {
  ALLOWED_CATEGORIES,
  DISALLOWED_FAST_FOOD_KEYWORDS,
} from '@/constants/serviceArea';
import {
  HEALTH_LABELS,
  type HealthLabel,
  type RestaurantMenuItem,
} from '@/data/restaurantDashboardData';
import type { FoodCategory } from '@/types/domain';

export interface MenuItemFormValues {
  name: string;
  description: string;
  category: FoodCategory;
  priceIdr: number;
  calories: number;
  proteinGrams: number;
  healthLabel: HealthLabel;
  isAvailable: boolean;
}

interface MenuItemModalProps {
  initialItem: RestaurantMenuItem | null;
  onClose: () => void;
  onSave: (values: MenuItemFormValues) => void;
}

export function MenuItemModal({
  initialItem,
  onClose,
  onSave,
}: MenuItemModalProps) {
  const [name, setName] = useState(initialItem?.name ?? '');
  const [description, setDescription] = useState(
    initialItem?.description ?? ''
  );
  const [category, setCategory] = useState<FoodCategory>(
    initialItem?.category ?? 'Rice Bowls'
  );
  const [price, setPrice] = useState(
    initialItem ? String(initialItem.priceIdr) : ''
  );
  const [calories, setCalories] = useState(
    initialItem?.nutrition ? String(initialItem.nutrition.calories) : ''
  );
  const [protein, setProtein] = useState(
    initialItem?.nutrition ? String(initialItem.nutrition.proteinGrams) : ''
  );
  const [healthLabel, setHealthLabel] = useState<HealthLabel>(
    initialItem?.healthLabel ?? 'High Protein'
  );
  const [isAvailable, setIsAvailable] = useState(
    initialItem ? initialItem.isAvailable : true
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPrice = Number(price);

    if (!trimmedName || !(parsedPrice > 0)) {
      setError('Nama menu dan harga di atas Rp 0 wajib diisi.');
      return;
    }

    // Validasi sederhana kebijakan Healthy-Only Healthtake
    const combinedText = `${trimmedName} ${description}`.toLowerCase();
    const blockedWord = DISALLOWED_FAST_FOOD_KEYWORDS.find((word) =>
      combinedText.includes(word)
    );
    if (blockedWord) {
      setError(
        `Menu melanggar kebijakan Healthy-Only Healthtake (kata terlarang: "${blockedWord}").`
      );
      return;
    }

    onSave({
      name: trimmedName,
      description:
        description.trim() ||
        'Freshly prepared healthy dish made with whole-food ingredients.',
      category,
      priceIdr: Math.round(parsedPrice),
      calories: Math.max(0, Number(calories) || 0),
      proteinGrams: Math.max(0, Number(protein) || 0),
      healthLabel,
      isAvailable,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[440px] space-y-3 rounded-[20px] bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="menu-modal-title" className="text-base font-bold text-brand-ink">
            {initialItem ? 'Edit menu item' : 'Add menu item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-subtle text-neutral-600 transition hover:bg-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <label className="grid gap-1 text-xs font-semibold text-neutral-600">
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Grilled Chicken Bowl"
            className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2.5 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
          />
        </label>

        <label className="grid gap-1 text-xs font-semibold text-neutral-600">
          Description
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief ingredients or preparation notes"
            className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
          />
        </label>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="grid gap-1 text-xs font-semibold text-neutral-600">
            Price (Rp)
            <input
              type="number"
              min="0"
              step="500"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="25000"
              className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-neutral-600">
            Calories (kcal)
            <input
              type="number"
              min="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="450"
              className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-neutral-600">
            Protein (g)
            <input
              type="number"
              min="0"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="35"
              className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="grid gap-1 text-xs font-semibold text-neutral-600">
            Health label
            <select
              value={healthLabel}
              onChange={(e) => setHealthLabel(e.target.value as HealthLabel)}
              className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2.5 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
            >
              {HEALTH_LABELS.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-xs font-semibold text-neutral-600">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FoodCategory)}
              className="rounded-xl border border-black/10 bg-brand-subtle px-3 py-2.5 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
            >
              {ALLOWED_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold text-neutral-700">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-4 w-4 accent-brand-primary"
          />
          Available for ordering
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand-primary px-5 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            Save item
          </button>
        </div>
      </form>
    </div>
  );
}
