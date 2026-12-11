import { useCallback, useEffect, useRef, useState } from 'react';
import type { MenuItem, Order, Restaurant } from '../types/domain';
import {
  fetchMyMenu,
  fetchMyOrders,
  fetchMyRestaurant,
  updateRestaurant,
  updateMenuItem,
  deleteMenuItem,
  createMenuItem,
  updateOrderStatus,
  simulateNextOrderStep,
} from '../services/restaurantService';
import { supabase } from '../services/supabase';

export interface DashboardData {
  restaurant: Restaurant | null;
  menu: MenuItem[];
  orders: Order[];
  newOrderAlerts: Order[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  dismissOrderAlert: (orderId: string) => void;
  toggleOpen: () => Promise<void>;
  saveRestaurant: (patch: Parameters<typeof updateRestaurant>[1]) => Promise<void>;
  addMenuItem: (input: Parameters<typeof createMenuItem>[0]) => Promise<MenuItem>;
  editMenuItem: (id: string, patch: Parameters<typeof updateMenuItem>[1]) => Promise<void>;
  removeMenuItem: (id: string) => Promise<void>;
  setOrderStatus: (orderId: string, status: string) => Promise<void>;
  simulateNextStep: (orderId: string) => Promise<void>;
}

export function useDashboardData(): DashboardData {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [newOrderAlerts, setNewOrderAlerts] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const seenOrderIdsRef = useRef<Set<string>>(new Set());
  const initializedOrdersRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const [r, m, o] = await Promise.all([fetchMyRestaurant(), fetchMyMenu(), fetchMyOrders()]);
      setRestaurant(r);
      setMenu(m);
      setOrders(o);

      if (initializedOrdersRef.current) {
        const incoming = o.filter(
          (order) => order.status === 'pending' && !seenOrderIdsRef.current.has(order.id),
        );
        if (incoming.length > 0) {
          setNewOrderAlerts((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            return [...incoming.filter((item) => !existingIds.has(item.id)), ...prev];
          });
        }
      } else {
        initializedOrdersRef.current = true;
      }
      for (const order of o) {
        seenOrderIdsRef.current.add(order.id);
      }
      // Drop alerts for orders that are no longer pending.
      const pendingIds = new Set(o.filter((order) => order.status === 'pending').map((order) => order.id));
      setNewOrderAlerts((prev) => prev.filter((item) => pendingIds.has(item.id)));

      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    // Poll REST every 3s so concurrent customer checkouts and driver status
    // updates appear reliably even without Realtime sockets.
    const intervalId = window.setInterval(() => {
      void load();
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [load]);

  // Realtime: re-fetch orders when any order changes (insert/update/delete).
  const channelRef = useRef<ReturnType<NonNullable<typeof supabase>['channel']> | null>(null);
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const channel = client
      .channel('restaurant-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          void load();
        },
      )
      .subscribe();
    channelRef.current = channel;
    return () => {
      void client.removeChannel(channel);
    };
  }, [load]);

  const toggleOpen = useCallback(async () => {
    if (!restaurant) return;
    const updated = await updateRestaurant(restaurant.id, { is_open: !restaurant.is_open });
    setRestaurant(updated);
  }, [restaurant]);

  const saveRestaurant = useCallback(
    async (patch: Parameters<typeof updateRestaurant>[1]) => {
      if (!restaurant) return;
      const updated = await updateRestaurant(restaurant.id, patch);
      setRestaurant(updated);
    },
    [restaurant],
  );

  const addMenuItem = useCallback(async (input: Parameters<typeof createMenuItem>[0]) => {
    const created = await createMenuItem(input);
    setMenu((prev) => [...prev, created]);
    return created;
  }, []);

  const editMenuItem = useCallback(
    async (id: string, patch: Parameters<typeof updateMenuItem>[1]) => {
      const updated = await updateMenuItem(id, patch);
      setMenu((prev) => prev.map((m) => (m.id === id ? updated : m)));
    },
    [],
  );

  const removeMenuItem = useCallback(async (id: string) => {
    await deleteMenuItem(id);
    setMenu((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const dismissOrderAlert = useCallback((orderId: string) => {
    setNewOrderAlerts((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  const setOrderStatus = useCallback(async (orderId: string, status: string) => {
    await updateOrderStatus(orderId, status);
    // The status endpoint returns the bare order row (no items/customer), so
    // refresh the full list rather than patching a stripped object into state.
    await load();
  }, [load]);

  const simulateNextStep = useCallback(async (orderId: string) => {
    await simulateNextOrderStep(orderId);
    await load();
  }, [load]);

  return {
    restaurant,
    menu,
    orders,
    newOrderAlerts,
    loading,
    error,
    refresh: load,
    dismissOrderAlert,
    toggleOpen,
    saveRestaurant,
    addMenuItem,
    editMenuItem,
    removeMenuItem,
    setOrderStatus,
    simulateNextStep,
  };
}
