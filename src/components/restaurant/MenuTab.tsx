import { Drumstick, Leaf, Plus, Salad, Utensils } from 'lucide-react';
import type {
  HealthLabel,
  RestaurantMenuItem,
} from '@/data/restaurantDashboardData';
import { formatIdr } from '@/utils/format';

interface MenuTabProps {
  menuItems: RestaurantMenuItem[];
  onAddClick: () => void;
  onEditClick: (item: RestaurantMenuItem) => void;
  onDeleteClick: (itemId: string) => void;
  onToggleAvailability: (itemId: string) => void;
}

function HealthLabelIcon({ label }: { label: HealthLabel }) {
  switch (label) {
    case 'High Protein':
      return <Drumstick className="h-5 w-5 text-brand-primary" />;
    case 'Low Calorie':
      return <Salad className="h-5 w-5 text-brand-primary" />;
    case 'Plant-Based':
      return <Leaf className="h-5 w-5 text-brand-primary" />;
    case 'Student Value':
      return <Utensils className="h-5 w-5 text-brand-primary" />;
  }
}

export function MenuTab({
  menuItems,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onToggleAvailability,
}: MenuTabProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-brand-ink">
          Menu items ({menuItems.length})
        </h2>
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Add menu item
        </button>
      </div>

      <section className="rounded-[20px] bg-brand-subtle p-5">
        {menuItems.length === 0 ? (
          <p className="py-3 text-xs text-neutral-500">
            No menu yet. Add your first healthy dish.
          </p>
        ) : (
          <div className="space-y-2.5">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-3 rounded-[14px] bg-white p-3.5 transition sm:flex-row sm:items-center ${
                  item.isAvailable ? '' : 'opacity-60'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10">
                    <HealthLabelIcon label={item.healthLabel} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-brand-ink">
                      {item.name}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                      <span>{item.nutrition?.calories ?? 0} kcal</span>
                      <span>·</span>
                      <span>{item.nutrition?.proteinGrams ?? 0}g protein</span>
                      <span>·</span>
                      <span className="rounded-full bg-brand-subtle px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                        {item.healthLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-brand-primary">
                      {formatIdr(item.priceIdr)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.isAvailable}
                    aria-label={`Toggle availability for ${item.name}`}
                    onClick={() => onToggleAvailability(item.id)}
                    className={`relative h-[22px] w-10 rounded-full transition-colors ${
                      item.isAvailable ? 'bg-brand-primary' : 'bg-neutral-300'
                    }`}
                  >
                    <span
                      className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full bg-white transition-transform ${
                        item.isAvailable ? 'translate-x-[18px]' : ''
                      }`}
                    />
                  </button>
                  <span className="min-w-[60px] text-xs font-medium text-neutral-500">
                    {item.isAvailable ? 'Available' : 'Sold out'}
                  </span>

                  <button
                    type="button"
                    onClick={() => onEditClick(item)}
                    className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteClick(item.id)}
                    className="rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
