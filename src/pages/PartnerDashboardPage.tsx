import {
  CheckCircle2,
  ChefHat,
  Edit3,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALLOWED_CATEGORIES, ORDER_STATUS_LABELS } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import type { FoodCategory, MenuItem } from '@/types/domain';
import { formatIdr } from '@/utils/format';

const LOCAL_FOOD_PRESETS = [
  { label: 'Healthy Bowl', url: '/images/bowl-greens.jpg' },
  { label: 'Balanced Warteg', url: '/images/warteg-sehat.jpg' },
  { label: 'Grilled Dish', url: '/images/dapur-bakar.jpg' },
  { label: 'Fresh Salad', url: '/images/fresh-salad.jpg' },
  { label: 'Clear Soup', url: '/images/healthy-soup.jpg' },
  { label: 'Fruit & Drinks', url: '/images/fruit-drinks.jpg' },
];

export function PartnerDashboardPage() {
  const {
    restaurants,
    activePartnerRestaurantId,
    setActivePartnerRestaurantId,
    menuItems,
    orders,
    updateOrderStatus,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
    updateRestaurantProfile,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'orders' | 'menu' | 'profile'>('orders');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [policyError, setPolicyError] = useState<string | null>(null);

  // Menu form state
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishCategory, setDishCategory] = useState<FoodCategory>('Rice Bowls');
  const [dishPrice, setDishPrice] = useState('32000');
  const [dishCalories, setDishCalories] = useState('420');
  const [dishProtein, setDishProtein] = useState('30');
  const [dishImageUrl, setDishImageUrl] = useState(LOCAL_FOOD_PRESETS[0].url);

  const currentRestaurant =
    restaurants.find((r) => r.id === activePartnerRestaurantId) ?? restaurants[0];

  // Profile form state synced on switch
  const [profileDesc, setProfileDesc] = useState(currentRestaurant.description);
  const [profileMinOrder, setProfileMinOrder] = useState(
    String(currentRestaurant.minimumOrderIdr)
  );
  const [profileEta, setProfileEta] = useState(
    String(currentRestaurant.estimatedDeliveryMinutes)
  );

  const kitchenOrders = useMemo(
    () => orders.filter((o) => o.restaurantId === currentRestaurant.id),
    [orders, currentRestaurant.id]
  );
  const incomingOrders = kitchenOrders.filter((o) => o.status === 'pending');
  const activeOrders = kitchenOrders.filter((o) =>
    ['accepted', 'preparing', 'ready_for_pickup', 'finding_driver', 'driver_assigned', 'picked_up', 'on_the_way'].includes(
      o.status
    )
  );
  const completedOrders = kitchenOrders.filter((o) => o.status === 'delivered');
  const totalSalesIdr = completedOrders.reduce((sum, o) => sum + o.subtotalIdr, 0);

  const kitchenMenu = useMemo(
    () => menuItems.filter((m) => m.restaurantId === currentRestaurant.id),
    [menuItems, currentRestaurant.id]
  );

  const openAddModal = () => {
    setEditingItem(null);
    setPolicyError(null);
    setDishName('');
    setDishDesc('');
    setDishCategory(currentRestaurant.category);
    setDishPrice('30000');
    setDishCalories('400');
    setDishProtein('28');
    setDishImageUrl(currentRestaurant.coverImageUrl);
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setPolicyError(null);
    setDishName(item.name);
    setDishDesc(item.description);
    setDishCategory(item.category);
    setDishPrice(String(item.priceIdr));
    setDishCalories(String(item.nutrition?.calories ?? 400));
    setDishProtein(String(item.nutrition?.proteinGrams ?? 25));
    setDishImageUrl(item.imageUrl ?? currentRestaurant.coverImageUrl);
    setModalOpen(true);
  };

  const handleSaveMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    setPolicyError(null);
    const payload = {
      restaurantId: currentRestaurant.id,
      name: dishName.trim(),
      description: dishDesc.trim(),
      category: dishCategory,
      priceIdr: Math.max(5000, Number(dishPrice) || 25000),
      imageUrl: dishImageUrl,
      nutrition: {
        calories: Number(dishCalories) || 400,
        proteinGrams: Number(dishProtein) || 25,
        carbsGrams: 42,
        fatGrams: 12,
      },
      isAvailable: editingItem ? editingItem.isAvailable : true,
    };

    const res = editingItem
      ? updateMenuItem(editingItem.id, payload)
      : addMenuItem(payload);

    if (!res.ok) {
      setPolicyError(res.message ?? 'Dish violates Healthy-Only policy.');
      return;
    }
    setModalOpen(false);
  };

  const handleKitchenChange = (nextId: string) => {
    setActivePartnerRestaurantId(nextId);
    const next = restaurants.find((r) => r.id === nextId);
    if (next) {
      setProfileDesc(next.description);
      setProfileMinOrder(String(next.minimumOrderIdr));
      setProfileEta(String(next.estimatedDeliveryMinutes));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl border border-brand-ink/10 bg-brand-cream p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-white">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-primary">
                Restaurant Partner Dashboard
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select partner kitchen"
                  value={currentRestaurant.id}
                  onChange={(e) => handleKitchenChange(e.target.value)}
                  className="rounded-xl bg-white px-3 py-1.5 text-base font-bold text-brand-ink ring-1 ring-brand-ink/10 focus:outline-none"
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-accent">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
                  Healthy Verified
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateRestaurantProfile(currentRestaurant.id, {
                isOpen: !currentRestaurant.isOpen,
              })
            }
            className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
              currentRestaurant.isOpen
                ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
                : 'bg-neutral-300 text-brand-ink'
            }`}
          >
            {currentRestaurant.isOpen ? 'Kitchen: Open' : 'Kitchen: Closed'}
          </button>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'overview', label: 'Overview' },
            {
              id: 'orders',
              label: `Orders (${incomingOrders.length + activeOrders.length})`,
            },
            { id: 'menu', label: `Menu (${kitchenMenu.length})` },
            { id: 'profile', label: 'Profile & Sales' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-brand-ink text-white'
                : 'bg-white text-neutral-600 ring-1 ring-brand-ink/10 hover:bg-brand-subtle'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* KPIs */}
      {(tab === 'overview' || tab === 'profile') && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-brand-ink/10 bg-white p-4">
            <p className="text-xs text-neutral-500">Completed Sales</p>
            <p className="mt-1 text-xl font-extrabold text-brand-primary">
              {formatIdr(totalSalesIdr)}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-ink/10 bg-white p-4">
            <p className="text-xs text-neutral-500">Incoming Orders</p>
            <p className="mt-1 text-xl font-extrabold text-brand-ink">
              {incomingOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-ink/10 bg-white p-4">
            <p className="text-xs text-neutral-500">Active Kitchen Queue</p>
            <p className="mt-1 text-xl font-extrabold text-brand-ink">
              {activeOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-ink/10 bg-white p-4">
            <p className="text-xs text-neutral-500">Customer Rating</p>
            <p className="mt-1 text-xl font-extrabold text-brand-ink">
              ★ {currentRestaurant.rating.toFixed(1)}
            </p>
          </div>
        </div>
      )}

      {/* Orders View */}
      {(tab === 'orders' || tab === 'overview') && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
            <h2 className="text-base font-bold text-brand-ink">
              Incoming Orders ({incomingOrders.length})
            </h2>
            {incomingOrders.length === 0 ? (
              <p className="mt-3 text-xs text-neutral-500">
                No pending orders right now. Place a customer order to see it arrive live!
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {incomingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-brand-primary/30 bg-brand-cream/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-brand-ink">
                        #{order.id} · {order.customerName}
                      </span>
                      <span className="text-xs font-bold text-brand-primary">
                        {formatIdr(order.subtotalIdr)}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-neutral-700">
                      {order.items.map((item, i) => (
                        <li key={i}>
                          {item.quantity}× {item.name}
                        </li>
                      ))}
                    </ul>
                    {order.notes && (
                      <p className="mt-1.5 text-[11px] font-medium text-amber-800">
                        Note: {order.notes}
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(order.id, 'accepted');
                          showToast(`Accepted #${order.id}`);
                        }}
                        className="flex-1 rounded-full bg-brand-primary py-2 text-xs font-bold text-white hover:bg-brand-primary-hover"
                      >
                        Accept Order
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(order.id, 'cancelled');
                          showToast(`Rejected #${order.id}`);
                        }}
                        className="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
            <h2 className="text-base font-bold text-brand-ink">
              Active Kitchen Queue ({activeOrders.length})
            </h2>
            {activeOrders.length === 0 ? (
              <p className="mt-3 text-xs text-neutral-500">
                Accepted orders appear here so you can update prep and request drivers.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {activeOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-brand-ink/10 bg-brand-surface p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-brand-ink">
                        #{order.id} · {order.customerName}
                      </span>
                      <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {order.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, 'preparing');
                            showToast(`#${order.id} is now preparing`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-bold text-white"
                        >
                          <ChefHat className="h-3.5 w-3.5" />
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, 'ready_for_pickup');
                            showToast(`#${order.id} ready for pickup`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Ready for Pickup
                        </button>
                      )}
                      {order.status === 'ready_for_pickup' && (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, 'finding_driver');
                            showToast(`Searching UMN driver for #${order.id}`);
                          }}
                          className="rounded-full bg-brand-ink px-4 py-2 text-xs font-bold text-white"
                        >
                          Request Available Driver
                        </button>
                      )}
                      {order.status === 'finding_driver' && (
                        <span className="text-xs font-semibold text-amber-700">
                          Waiting for online driver to accept in Driver Dashboard...
                        </span>
                      )}
                      {['driver_assigned', 'picked_up', 'on_the_way'].includes(
                        order.status
                      ) && (
                        <span className="text-xs font-semibold text-brand-primary">
                          Driver: {order.driverName ?? 'Assigned'} ·{' '}
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Menu Management */}
      {tab === 'menu' && (
        <section className="space-y-4 rounded-2xl border border-brand-ink/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-brand-ink">
                Menu Management · {currentRestaurant.name}
              </h2>
              <p className="text-xs text-neutral-500">
                Healthy-Only Policy enforced: fast food and sugary junk items are blocked
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-brand-primary-hover"
            >
              <Plus className="h-4 w-4" />
              Add Healthy Dish
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {kitchenMenu.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl border border-brand-ink/10 bg-brand-surface p-3"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-brand-ink">
                    {item.name}
                  </h3>
                  <p className="text-xs font-semibold text-brand-primary">
                    {formatIdr(item.priceIdr)} · {item.nutrition?.calories ?? 0} kcal
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMenuItemAvailability(item.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.isAvailable
                          ? 'bg-emerald-100 text-brand-accent'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Sold Out'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-brand-ink"
                    >
                      <Edit3 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMenuItem(item.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Profile & Sales */}
      {tab === 'profile' && (
        <div className="grid gap-5 md:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateRestaurantProfile(currentRestaurant.id, {
                description: profileDesc,
                minimumOrderIdr: Number(profileMinOrder) || 15000,
                estimatedDeliveryMinutes: Number(profileEta) || 20,
              });
            }}
            className="space-y-3 rounded-2xl border border-brand-ink/10 bg-white p-5"
          >
            <h2 className="text-base font-bold text-brand-ink">
              Kitchen Profile Settings
            </h2>
            <div>
              <label className="text-xs font-semibold text-neutral-600">
                Description
              </label>
              <textarea
                rows={3}
                value={profileDesc}
                onChange={(e) => setProfileDesc(e.target.value)}
                className="mt-1 w-full rounded-xl bg-brand-subtle p-3 text-xs text-brand-ink focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-neutral-600">
                  Min. Order (IDR)
                </label>
                <input
                  type="number"
                  value={profileMinOrder}
                  onChange={(e) => setProfileMinOrder(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold text-brand-ink"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-600">
                  Est. Prep/Delivery (min)
                </label>
                <input
                  type="number"
                  value={profileEta}
                  onChange={(e) => setProfileEta(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold text-brand-ink"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-full bg-brand-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-primary-hover"
            >
              Save Profile
            </button>
          </form>

          <section className="rounded-2xl border border-brand-ink/10 bg-white p-5">
            <h2 className="text-base font-bold text-brand-ink">
              Order History ({completedOrders.length} delivered)
            </h2>
            {completedOrders.length === 0 ? (
              <p className="mt-2 text-xs text-neutral-500">
                No completed orders for this kitchen yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {completedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl bg-brand-surface p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-brand-ink">
                        #{o.id} · {o.customerName}
                      </p>
                      <p className="text-neutral-500">{o.createdAt}</p>
                    </div>
                    <span className="font-bold text-brand-primary">
                      {formatIdr(o.subtotalIdr)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add/Edit Dish Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveMenuItem}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-brand-ink">
                {editingItem ? 'Edit Dish' : 'Add Healthy Dish'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {policyError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{policyError}</span>
              </div>
            )}

            <input
              type="text"
              required
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Dish name (e.g., Grilled Salmon Quinoa Bowl)"
              className="w-full rounded-xl bg-brand-subtle px-3.5 py-2.5 text-xs font-medium text-brand-ink"
            />
            <textarea
              rows={2}
              required
              value={dishDesc}
              onChange={(e) => setDishDesc(e.target.value)}
              placeholder="Ingredients & natural preparation description"
              className="w-full rounded-xl bg-brand-subtle px-3.5 py-2.5 text-xs text-brand-ink"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={dishCategory}
                onChange={(e) => setDishCategory(e.target.value as FoodCategory)}
                className="rounded-xl bg-brand-subtle px-3 py-2 text-xs font-semibold text-brand-ink"
              >
                {ALLOWED_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min="5000"
                step="1000"
                value={dishPrice}
                onChange={(e) => setDishPrice(e.target.value)}
                placeholder="Price (IDR)"
                className="rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold text-brand-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-neutral-500">Calories (kcal)</label>
                <input
                  type="number"
                  value={dishCalories}
                  onChange={(e) => setDishCalories(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] text-neutral-500">Protein (g)</label>
                <input
                  type="number"
                  value={dishProtein}
                  onChange={(e) => setDishProtein(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-neutral-600">
                Select Food Image
              </p>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {LOCAL_FOOD_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setDishImageUrl(preset.url)}
                    className={`overflow-hidden rounded-xl border p-1 text-center text-[10px] font-semibold ${
                      dishImageUrl === preset.url
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                        : 'border-brand-ink/10'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-10 w-full rounded-lg object-cover"
                    />
                    <span className="mt-0.5 block truncate">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-brand-primary py-3 text-xs font-bold text-white hover:bg-brand-primary-hover"
            >
              {editingItem ? 'Save Changes' : 'Publish Healthy Dish'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
