import { useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  MenuItemModal,
  type MenuItemFormValues,
} from '@/components/restaurant/MenuItemModal';
import { MenuTab } from '@/components/restaurant/MenuTab';
import { OrdersTab } from '@/components/restaurant/OrdersTab';
import { OverviewTab } from '@/components/restaurant/OverviewTab';
import { ProfileSalesTab } from '@/components/restaurant/ProfileSalesTab';
import { RestaurantHeader } from '@/components/restaurant/RestaurantHeader';
import {
  INITIAL_RESTAURANT_MENU,
  INITIAL_RESTAURANT_ORDERS,
  INITIAL_RESTAURANT_PROFILE,
  type RestaurantMenuItem,
  type RestaurantOrder,
} from '@/data/restaurantDashboardData';
import { RESTAURANT_AUTH_STORAGE_KEY } from '@/pages/restaurant/RestaurantLoginPage';
import type { OrderStatus } from '@/types/domain';

type DashboardTab = 'overview' | 'orders' | 'menu' | 'profile';

const SIMULATED_CUSTOMERS = ['Dimas', 'Aulia', 'Putri', 'Bagas'] as const;

export function RestaurantDashboardPage() {
  const navigate = useNavigate();
  const isLoggedIn =
    sessionStorage.getItem(RESTAURANT_AUTH_STORAGE_KEY) === 'true';

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isKitchenOpen, setIsKitchenOpen] = useState<boolean>(
    INITIAL_RESTAURANT_PROFILE.isOpen
  );
  const [orders, setOrders] = useState<RestaurantOrder[]>(
    INITIAL_RESTAURANT_ORDERS
  );
  const [menuItems, setMenuItems] = useState<RestaurantMenuItem[]>(
    INITIAL_RESTAURANT_MENU
  );
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] =
    useState<RestaurantMenuItem | null>(null);
  const nextOrderSeqRef = useRef(1046);

  const revenueTodayIdr = useMemo(
    () =>
      orders
        .filter(
          (o) => o.isToday && !['pending', 'cancelled'].includes(o.status)
        )
        .reduce((sum, o) => sum + o.subtotalIdr, 0),
    [orders]
  );

  const activeOrderBadgeCount = useMemo(
    () =>
      orders.filter((o) =>
        ['pending', 'preparing', 'ready_for_pickup'].includes(o.status)
      ).length,
    [orders]
  );

  // Jika belum login, arahkan ke halaman login restoran
  if (!isLoggedIn) {
    return <Navigate to="/restaurant/login" replace />;
  }

  const handleLogout = () => {
    // TODO (Supabase): Panggil `await supabase.auth.signOut()` sebelum pindah ke halaman login.
    sessionStorage.removeItem(RESTAURANT_AUTH_STORAGE_KEY);
    navigate('/restaurant/login', { replace: true });
  };

  const handleToggleKitchen = () => {
    const nextOpen = !isKitchenOpen;
    setIsKitchenOpen(nextOpen);
    // TODO (Supabase): Update kolom `is_open` pada tabel `restaurants` berdasarkan `restaurant.id`.
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      )
    );
    // TODO (Supabase): Update kolom `status` pada tabel `orders` untuk `orderId` terkait.
  };

  const handleSimulateOrder = () => {
    const availableDish = menuItems.find((item) => item.isAvailable);
    if (!availableDish) {
      window.alert('Add or enable at least one available menu item first.');
      return;
    }

    const seq = nextOrderSeqRef.current++;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const simulatedOrder: RestaurantOrder = {
      id: `HT-${seq}`,
      customerName: SIMULATED_CUSTOMERS[seq % SIMULATED_CUSTOMERS.length],
      restaurantId: INITIAL_RESTAURANT_PROFILE.id,
      restaurantName: INITIAL_RESTAURANT_PROFILE.name,
      pickupAddress: INITIAL_RESTAURANT_PROFILE.address,
      fulfillmentMode: 'delivery',
      status: 'pending',
      deliveryAddress: 'UMN Student Dormitory',
      paymentMethod: 'QRIS',
      items: [
        {
          menuItemId: availableDish.id,
          name: availableDish.name,
          quantity: 1,
          unitPriceIdr: availableDish.priceIdr,
        },
      ],
      subtotalIdr: availableDish.priceIdr,
      deliveryFeeIdr: INITIAL_RESTAURANT_PROFILE.deliveryFeeIdr,
      discountIdr: 0,
      totalIdr:
        availableDish.priceIdr + INITIAL_RESTAURANT_PROFILE.deliveryFeeIdr,
      createdAt: nowTime,
      isToday: true,
    };

    // TODO (Supabase): Di produksi, pesanan baru masuk otomatis lewat Supabase Realtime subscription.
    setOrders((prev) => [simulatedOrder, ...prev]);
  };

  const handleOpenAddMenu = () => {
    setEditingMenuItem(null);
    setIsMenuModalOpen(true);
  };

  const handleOpenEditMenu = (item: RestaurantMenuItem) => {
    setEditingMenuItem(item);
    setIsMenuModalOpen(true);
  };

  const handleSaveMenuItem = (values: MenuItemFormValues) => {
    if (editingMenuItem) {
      // TODO (Supabase): Jalankan `supabase.from('menu_items').update(...).eq('id', editingMenuItem.id)`.
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === editingMenuItem.id
            ? {
                ...item,
                name: values.name,
                description: values.description,
                category: values.category,
                priceIdr: values.priceIdr,
                healthLabel: values.healthLabel,
                isAvailable: values.isAvailable,
                nutrition: {
                  calories: values.calories,
                  proteinGrams: values.proteinGrams,
                  carbsGrams: item.nutrition?.carbsGrams ?? 40,
                  fatGrams: item.nutrition?.fatGrams ?? 12,
                },
              }
            : item
        )
      );
    } else {
      const newItem: RestaurantMenuItem = {
        id: `item-${Date.now()}`,
        restaurantId: INITIAL_RESTAURANT_PROFILE.id,
        name: values.name,
        description: values.description,
        category: values.category,
        priceIdr: values.priceIdr,
        healthLabel: values.healthLabel,
        isAvailable: values.isAvailable,
        nutrition: {
          calories: values.calories,
          proteinGrams: values.proteinGrams,
          carbsGrams: 40,
          fatGrams: 12,
        },
        soldCount: 0,
      };
      // TODO (Supabase): Jalankan `supabase.from('menu_items').insert(...)`.
      setMenuItems((prev) => [...prev, newItem]);
    }

    setIsMenuModalOpen(false);
    setEditingMenuItem(null);
  };

  const handleToggleMenuAvailability = (itemId: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
      )
    );
    // TODO (Supabase): Update kolom `is_available` pada tabel `menu_items` untuk `itemId`.
  };

  const handleDeleteMenuItem = (itemId: string) => {
    if (!window.confirm('Delete this menu item?')) return;
    setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
    // TODO (Supabase): Jalankan `supabase.from('menu_items').delete().eq('id', itemId)`.
  };

  const tabs: Array<{ id: DashboardTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: `Orders (${activeOrderBadgeCount})` },
    { id: 'menu', label: `Menu (${menuItems.length})` },
    { id: 'profile', label: 'Profile & Sales' },
  ];

  return (
    <div className="min-h-screen bg-white text-brand-ink">
      <RestaurantHeader
        restaurant={INITIAL_RESTAURANT_PROFILE}
        isKitchenOpen={isKitchenOpen}
        onToggleKitchen={handleToggleKitchen}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-[1100px] px-5 pb-12">
        {/* Navigation Tabs */}
        <nav
          aria-label="Restaurant dashboard sections"
          className="mb-4 flex flex-wrap gap-2"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-brand-ink text-white'
                    : 'border border-black/10 bg-white text-brand-ink hover:bg-brand-subtle'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active Tab Content */}
        {activeTab === 'overview' && (
          <OverviewTab
            orders={orders}
            menuItems={menuItems}
            revenueTodayIdr={revenueTodayIdr}
            rating={INITIAL_RESTAURANT_PROFILE.rating}
            onUpdateStatus={handleUpdateOrderStatus}
            onOpenOrdersTab={() => setActiveTab('orders')}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersTab
            orders={orders}
            onUpdateStatus={handleUpdateOrderStatus}
            onSimulateOrder={handleSimulateOrder}
          />
        )}

        {activeTab === 'menu' && (
          <MenuTab
            menuItems={menuItems}
            onAddClick={handleOpenAddMenu}
            onEditClick={handleOpenEditMenu}
            onDeleteClick={handleDeleteMenuItem}
            onToggleAvailability={handleToggleMenuAvailability}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSalesTab
            restaurant={INITIAL_RESTAURANT_PROFILE}
            orders={orders}
            revenueTodayIdr={revenueTodayIdr}
          />
        )}
      </main>

      {isMenuModalOpen && (
        <MenuItemModal
          initialItem={editingMenuItem}
          onClose={() => {
            setIsMenuModalOpen(false);
            setEditingMenuItem(null);
          }}
          onSave={handleSaveMenuItem}
        />
      )}
    </div>
  );
}
