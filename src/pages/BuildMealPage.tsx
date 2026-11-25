import {
  Check,
  ChefHat,
  Clock,
  Flame,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomTrayPreview } from '@/components/CustomTrayPreview';
import { useApp } from '@/context/AppContext';
import {
  BUILDER_SLOTS,
  MEAL_BUILDER_OPTIONS,
  MEAL_BUILDER_PRESETS,
  MEAL_BUILDER_RESTAURANT_ID,
} from '@/data/mealBuilderData';
import type { BuilderSlot, MenuItem, NutritionInfo } from '@/types/domain';
import { formatIdr } from '@/utils/format';

export function BuildMealPage() {
  const navigate = useNavigate();
  const { restaurants, addToCart } = useApp();

  const customWarteg =
    restaurants.find((r) => r.id === MEAL_BUILDER_RESTAURANT_ID) ??
    restaurants[0];

  const [selectedIds, setSelectedIds] = useState<string[]>([
    'base-nasi-merah',
    'prot-ayam-bakar',
    'veg-buncis',
  ]);
  const [plateName, setPlateName] = useState('');
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [switchConfirm, setSwitchConfirm] = useState<string | null>(null);

  const selectedOptions = useMemo(
    () => MEAL_BUILDER_OPTIONS.filter((opt) => selectedIds.includes(opt.id)),
    [selectedIds]
  );

  const countsBySlot = useMemo(() => {
    const map: Record<BuilderSlot, number> = {
      base: 0,
      protein: 0,
      veggie: 0,
      side: 0,
      sambal: 0,
    };
    for (const opt of selectedOptions) {
      map[opt.slot] += 1;
    }
    return map;
  }, [selectedOptions]);

  const totalNutrition = useMemo<NutritionInfo>(() => {
    return selectedOptions.reduce(
      (acc, opt) => ({
        calories: acc.calories + opt.nutrition.calories,
        proteinGrams: Number((acc.proteinGrams + opt.nutrition.proteinGrams).toFixed(1)),
        carbsGrams: Number((acc.carbsGrams + opt.nutrition.carbsGrams).toFixed(1)),
        fatGrams: Number((acc.fatGrams + opt.nutrition.fatGrams).toFixed(1)),
      }),
      { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 }
    );
  }, [selectedOptions]);

  const unitPriceIdr = useMemo(
    () => selectedOptions.reduce((sum, opt) => sum + opt.priceIdr, 0),
    [selectedOptions]
  );

  const balanceBadge = useMemo(() => {
    if (totalNutrition.proteinGrams >= 30) return 'High-Protein Pick';
    if (totalNutrition.calories > 0 && totalNutrition.calories <= 360)
      return 'Light & Lean';
    if (countsBySlot.veggie >= 1 && countsBySlot.protein >= 1)
      return 'Balanced Whole-Food Plate';
    return 'Pick Base + Protein';
  }, [totalNutrition, countsBySlot]);

  const isReady = countsBySlot.base >= 1 && countsBySlot.protein >= 1;

  const macroSum =
    totalNutrition.proteinGrams +
    totalNutrition.carbsGrams +
    totalNutrition.fatGrams;
  const proteinPct =
    macroSum > 0 ? Math.round((totalNutrition.proteinGrams / macroSum) * 100) : 0;
  const carbsPct =
    macroSum > 0 ? Math.round((totalNutrition.carbsGrams / macroSum) * 100) : 0;
  const fatPct = macroSum > 0 ? Math.max(0, 100 - proteinPct - carbsPct) : 0;

  const toggleOption = (optionId: string, slot: BuilderSlot) => {
    setActivePresetId(null);
    const config = BUILDER_SLOTS.find((s) => s.id === slot);
    if (!config) return;

    setSelectedIds((prev) => {
      const exists = prev.includes(optionId);
      if (exists) {
        return prev.filter((id) => id !== optionId);
      }

      const slotIds = prev.filter((id) => {
        const opt = MEAL_BUILDER_OPTIONS.find((o) => o.id === id);
        return opt?.slot === slot;
      });

      if (config.max === 1) {
        const withoutSlot = prev.filter((id) => !slotIds.includes(id));
        return [...withoutSlot, optionId];
      }

      if (slotIds.length >= config.max) {
        // Replace oldest pick in that slot cleanly so user stays within limit
        const oldest = slotIds[0];
        return [...prev.filter((id) => id !== oldest), optionId];
      }

      return [...prev, optionId];
    });
  };

  const applyPreset = (presetId: string, optionIds: string[]) => {
    setSelectedIds([...optionIds]);
    setActivePresetId(presetId);
  };

  const handleAddToCart = (replaceExisting = false) => {
    if (!isReady) return;
    const summaryList = selectedOptions.map((o) => o.name).join(' + ');
    const customLabel = plateName.trim()
      ? `Custom: ${plateName.trim()}`
      : `Custom Warteg Plate (${selectedOptions.find((o) => o.slot === 'protein')?.name ?? 'Balanced'})`;

    const customMenuItem: MenuItem = {
      id: `custom-meal-${Date.now()}`,
      restaurantId: customWarteg.id,
      name: customLabel,
      description: summaryList,
      category: 'Balanced Warteg',
      priceIdr: unitPriceIdr,
      imageUrl: customWarteg.coverImageUrl,
      nutrition: totalNutrition,
      tags: ['Custom Build', balanceBadge],
      isAvailable: true,
    };

    const res = addToCart(
      customMenuItem,
      quantity,
      notes.trim() || undefined,
      replaceExisting
    );
    if (res.needsSwitchConfirm) {
      setSwitchConfirm(res.existingRestaurantName ?? 'another kitchen');
      return;
    }
    if (res.ok) {
      setSwitchConfirm(null);
      navigate('/cart');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-accent via-brand-primary to-[#2e7d32] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
              <ChefHat className="h-3.5 w-3.5" />
              {customWarteg.name}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">
              <MapPin className="h-3.5 w-3.5" />
              {customWarteg.distanceFromUmnKm} km from UMN
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">
              <Clock className="h-3.5 w-3.5" />
              ~{customWarteg.estimatedDeliveryMinutes} min
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-brand-accent">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
            Zero Deep-Fried · Sample Custom Warteg
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-[-.03em] tracking-tight sm:text-3xl">
          Build Your Own Healthy Warteg
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/90 sm:text-sm">
          Mix and match red rice or shirataki, lean grilled proteins, fresh greens, clear soups, and natural sambal—with live calories, macros, and student-friendly pricing calculated in real time.
        </p>

        {/* Smart Presets */}
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/80">
            <Sparkles className="h-3.5 w-3.5" />
            1-Tap Smart Goal Presets
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {MEAL_BUILDER_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id, preset.optionIds)}
                  className={`rounded-2xl px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'bg-white text-brand-ink shadow-sm'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <p className="text-xs font-extrabold">{preset.name}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      active ? 'text-neutral-600' : 'text-white/80'
                    }`}
                  >
                    {preset.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mobile live plate preview */}
      <div className="lg:hidden">
        <CustomTrayPreview selectedOptions={selectedOptions} />
      </div>

      {/* Main 2-column Builder Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: 5-step ingredient picker */}
        <div className="space-y-5 lg:col-span-2">
          {BUILDER_SLOTS.map((slotConfig) => {
            const slotOptions = MEAL_BUILDER_OPTIONS.filter(
              (opt) => opt.slot === slotConfig.id
            );
            const selectedCount = countsBySlot[slotConfig.id];
            const satisfiesMin = selectedCount >= slotConfig.min;

            return (
              <section
                key={slotConfig.id}
                className="rounded-2xl bg-brand-subtle p-4 shadow-2xs sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-ink/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                        satisfiesMin && selectedCount > 0
                          ? 'bg-brand-primary text-white'
                          : 'bg-brand-subtle text-brand-ink'
                      }`}
                    >
                      {slotConfig.step}
                    </span>
                    <div>
                      <h2 className="text-base font-semibold tracking-[-.015em] text-brand-ink">
                        {slotConfig.title}
                      </h2>
                      <p className="text-[11px] text-neutral-500">
                        {slotConfig.ruleLabel}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      selectedCount > 0
                        ? 'bg-brand-cream text-brand-primary'
                        : 'bg-brand-subtle text-neutral-500'
                    }`}
                  >
                    {selectedCount} / {slotConfig.max} selected
                  </span>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {slotOptions.map((option) => {
                    const selected = selectedIds.includes(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggleOption(option.id, slotConfig.id)}
                        className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                          selected
                            ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                            : 'border-brand-ink/10 bg-brand-surface/60 hover:bg-brand-cream/40'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <img
                            src={option.imageUrl}
                            alt={option.name}
                            className="h-11 w-11 shrink-0 object-contain drop-shadow-2xs"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-brand-ink">
                                {option.name}
                              </span>
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                                  selected
                                    ? 'border-brand-primary bg-brand-primary text-white'
                                    : 'border-neutral-300 bg-white'
                                }`}
                              >
                                {selected && <Check className="h-3 w-3" />}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-neutral-500">
                              {option.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-xs font-extrabold text-brand-primary">
                            +{formatIdr(option.priceIdr)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {option.badge && (
                              <span className="rounded-full bg-brand-cream px-2 py-0.5 text-[10px] font-bold text-brand-accent">
                                {option.badge}
                              </span>
                            )}
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-600 ring-1 ring-brand-ink/10">
                              {option.nutrition.calories} kcal ·{' '}
                              {option.nutrition.proteinGrams}g P
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right: Sticky Live Tray & Nutrition Summary */}
        <aside className="lg:col-span-1">
          <div className="sticky top-20 space-y-4 rounded-2xl bg-brand-subtle p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-brand-primary" />
                <h2 className="text-base font-extrabold text-brand-ink">
                  Your Custom Tray
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setActivePresetId(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-brand-ink"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            </div>

            <CustomTrayPreview selectedOptions={selectedOptions} />

            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1 text-xs font-semibold text-brand-accent">
              <Flame className="h-3.5 w-3.5 text-brand-primary" />
              {balanceBadge}
            </span>

            {/* Macro grid */}
            <div className="rounded-2xl bg-brand-surface p-3.5">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-white p-2 shadow-2xs">
                  <p className="text-sm font-semibold text-brand-ink">
                    {totalNutrition.calories}
                  </p>
                  <p className="text-[10px] text-neutral-500">kcal</p>
                </div>
                <div className="rounded-xl bg-white p-2 shadow-2xs">
                  <p className="text-sm font-semibold text-brand-primary">
                    {totalNutrition.proteinGrams}g
                  </p>
                  <p className="text-[10px] text-neutral-500">Protein</p>
                </div>
                <div className="rounded-xl bg-white p-2 shadow-2xs">
                  <p className="text-sm font-semibold text-brand-ink">
                    {totalNutrition.carbsGrams}g
                  </p>
                  <p className="text-[10px] text-neutral-500">Carbs</p>
                </div>
                <div className="rounded-xl bg-white p-2 shadow-2xs">
                  <p className="text-sm font-semibold text-brand-ink">
                    {totalNutrition.fatGrams}g
                  </p>
                  <p className="text-[10px] text-neutral-500">Fat</p>
                </div>
              </div>

              {/* 3-color macro ratio bar */}
              <div className="mt-3">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    style={{ width: `${proteinPct}%` }}
                    className="bg-brand-primary transition-all"
                  />
                  <div
                    style={{ width: `${carbsPct}%` }}
                    className="bg-amber-400 transition-all"
                  />
                  <div
                    style={{ width: `${fatPct}%` }}
                    className="bg-emerald-300 transition-all"
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[10px] font-medium text-neutral-500">
                  <span>Protein {proteinPct}%</span>
                  <span>Carbs {carbsPct}%</span>
                  <span>Fat {fatPct}%</span>
                </div>
              </div>
            </div>

            {/* Selected items list */}
            <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {selectedOptions.length === 0 ? (
                <p className="py-3 text-center text-neutral-400">
                  Start picking your base and protein on the left.
                </p>
              ) : (
                selectedOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-brand-surface/80 px-3 py-2"
                  >
                    <span className="truncate font-medium text-brand-ink">
                      {opt.name}
                    </span>
                    <span className="shrink-0 font-bold text-brand-primary">
                      {formatIdr(opt.priceIdr)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Custom Name & Notes */}
            <div className="space-y-2">
              <input
                type="text"
                value={plateName}
                onChange={(e) => setPlateName(e.target.value)}
                placeholder="Name your plate (optional, e.g. Post-Gym Bowl)"
                className="w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Kitchen notes (e.g. Separate soup, less salt)"
                className="w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />
            </div>

            {switchConfirm && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                <p className="font-bold">Replace existing cart?</p>
                <p className="mt-0.5 text-amber-800">
                  Your cart currently has items from {switchConfirm}. Replace with this custom warteg plate?
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(true)}
                    className="rounded-full bg-brand-primary px-3 py-1 font-bold text-white"
                  >
                    Replace Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwitchConfirm(null)}
                    className="rounded-full bg-white px-3 py-1 font-semibold text-brand-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-2.5 pt-1">
              <div className="flex items-center rounded-full bg-brand-subtle p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease plate quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase plate quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!isReady}
                onClick={() => handleAddToCart(false)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-primary px-4 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                <ShoppingBag className="h-4 w-4" />
                {isReady
                  ? `Add Plate · ${formatIdr(unitPriceIdr * quantity)}`
                  : 'Pick Base & Protein'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
