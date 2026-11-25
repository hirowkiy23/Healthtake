import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DISALLOWED_FAST_FOOD_KEYWORDS,
  PROMO_OFFERS,
  UMN_PRESET_ADDRESSES,
} from '@/constants/serviceArea';
import {
  DEMO_ACCOUNTS,
  SAMPLE_DRIVER,
  SAMPLE_MENU_ITEMS,
  SAMPLE_ORDERS,
  SAMPLE_RESTAURANTS,
  SAMPLE_REVIEWS,
} from '@/data/sampleData';
import type {
  CartItem,
  DriverProfile,
  FulfillmentMode,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Restaurant,
  Review,
  SavedAddress,
  SeasonalPromo,
  UserAccount,
  UserRole,
} from '@/types/domain';
import { ORDER_STATUS_FLOW } from '@/types/domain';
import { computeDeliveryFee } from '@/utils/format';
import { isPromoAvailable } from '@/utils/promotions';

const STORAGE_KEY = 'healthtake_mvp_v4';

function hydrateMenuPromos(items: MenuItem[]): MenuItem[] {
  const missingSampleItems = SAMPLE_MENU_ITEMS.filter(
    (sample) => !items.some((existing) => existing.id === sample.id)
  );
  const merged = [...items, ...missingSampleItems];
  const hasAnyPromo = merged.some((item) => Boolean(item.discountPercent));
  if (hasAnyPromo) return merged;
  return merged.map((item) => {
    const sample = SAMPLE_MENU_ITEMS.find((s) => s.id === item.id);
    if (!sample?.discountPercent) return item;
    return {
      ...item,
      priceIdr: sample.priceIdr,
      originalPriceIdr: sample.originalPriceIdr,
      discountPercent: sample.discountPercent,
    };
  });
}

function hydrateRestaurants(items: Restaurant[]): Restaurant[] {
  const missingSample = SAMPLE_RESTAURANTS.filter(
    (sample) => !items.some((existing) => existing.id === sample.id)
  );
  return [...items, ...missingSample].map((r) => {
    const sample = SAMPLE_RESTAURANTS.find((s) => s.id === r.id);
    if (!sample) return r;
    return {
      ...r,
      supportsMealBuilder: sample.supportsMealBuilder ?? r.supportsMealBuilder,
    };
  });
}

interface PersistedState {
  user: UserAccount | null;
  hasCompletedIntro: boolean;
  fulfillmentMode: FulfillmentMode;
  savedAddresses: SavedAddress[];
  selectedAddressId: string;
  favoriteRestaurantIds: string[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  cart: CartItem[];
  cartRestaurantId: string | null;
  appliedPromoCode: string | null;
  seasonalPromos: SeasonalPromo[];
  orders: Order[];
  reviews: Review[];
  driver: DriverProfile;
  declinedOrderIds: string[];
  activePartnerRestaurantId: string;
}

function getInitialPersistedState(): PersistedState {
  return {
    user: DEMO_ACCOUNTS.customer,
    hasCompletedIntro: true,
    fulfillmentMode: 'delivery',
    savedAddresses: [...UMN_PRESET_ADDRESSES],
    selectedAddressId: UMN_PRESET_ADDRESSES[0].id,
    favoriteRestaurantIds: ['sample-bowl-greens', 'sample-kebun-salad'],
    restaurants: [...SAMPLE_RESTAURANTS],
    menuItems: [...SAMPLE_MENU_ITEMS],
    cart: [],
    cartRestaurantId: null,
    appliedPromoCode: null,
    seasonalPromos: [],
    orders: [...SAMPLE_ORDERS],
    reviews: [...SAMPLE_REVIEWS],
    driver: { ...SAMPLE_DRIVER },
    declinedOrderIds: [],
    activePartnerRestaurantId: SAMPLE_RESTAURANTS[1].id,
  };
}

function loadState(): PersistedState {
  const fallback = getInitialPersistedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...fallback,
      ...parsed,
      savedAddresses:
        parsed.savedAddresses && parsed.savedAddresses.length > 0
          ? parsed.savedAddresses
          : fallback.savedAddresses,
      restaurants:
        parsed.restaurants && parsed.restaurants.length > 0
          ? hydrateRestaurants(parsed.restaurants)
          : fallback.restaurants,
      menuItems:
        parsed.menuItems && parsed.menuItems.length > 0
          ? hydrateMenuPromos(parsed.menuItems)
          : fallback.menuItems,
      orders:
        parsed.orders && parsed.orders.length > 0 ? parsed.orders : fallback.orders,
      reviews:
        parsed.reviews && parsed.reviews.length > 0 ? parsed.reviews : fallback.reviews,
      driver: parsed.driver ? { ...fallback.driver, ...parsed.driver } : fallback.driver,
    };
  } catch {
    return fallback;
  }
}

export interface PlaceOrderInput {
  notes?: string;
  paymentMethod: PaymentMethod;
}

export interface AddCartResult {
  ok: boolean;
  needsSwitchConfirm?: boolean;
  existingRestaurantName?: string;
}

interface AppContextValue {
  user: UserAccount | null;
  hasCompletedIntro: boolean;
  fulfillmentMode: FulfillmentMode;
  savedAddresses: SavedAddress[];
  selectedAddress: SavedAddress;
  favoriteRestaurantIds: string[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  cart: CartItem[];
  cartRestaurant: Restaurant | null;
  cartCount: number;
  cartSubtotalIdr: number;
  cartDeliveryFeeIdr: number;
  cartDiscountIdr: number;
  cartTotalIdr: number;
  appliedPromoCode: string | null;
  seasonalPromos: SeasonalPromo[];
  orders: Order[];
  reviews: Review[];
  driver: DriverProfile;
  declinedOrderIds: string[];
  activePartnerRestaurantId: string;
  toast: string | null;
  showToast: (message: string) => void;
  dismissToast: () => void;

  // Onboarding & Auth
  completeIntro: () => void;
  login: (email: string, password: string, role: UserRole) => void;
  loginWithPhone: (countryCode: string, phone: string, role: UserRole) => void;
  register: (name: string, email: string, phone: string, role: UserRole) => void;
  switchDemoRole: (role: UserRole) => void;
  logout: () => void;

  // Location & Fulfillment
  setFulfillmentMode: (mode: FulfillmentMode) => void;
  selectAddress: (id: string) => void;
  addSavedAddress: (label: string, address: string, distanceKm: number) => void;
  removeSavedAddress: (id: string) => void;

  // Favorites
  toggleFavorite: (restaurantId: string) => void;

  // Cart & Promo
  addToCart: (
    item: MenuItem,
    quantity?: number,
    notes?: string,
    replaceExistingCart?: boolean
  ) => AddCartResult;
  updateCartQty: (menuItemId: string, delta: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string | null) => { ok: boolean; message: string };

  // Seasonal promotions (demo admin)
  saveSeasonalPromo: (promo: SeasonalPromo) => { ok: boolean; message: string };
  deleteSeasonalPromo: (id: string) => void;
  toggleSeasonalPromo: (id: string) => void;

  // Orders
  placeOrder: (input: PlaceOrderInput) => Order | null;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    extra?: Partial<Pick<Order, 'driverName' | 'driverVehicle' | 'driverPlate'>>
  ) => void;
  advanceOrderStep: (orderId: string) => void;
  cancelOrder: (orderId: string) => void;

  // Reviews
  submitReview: (
    orderId: string,
    restaurantId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    comment: string
  ) => void;

  // Restaurant Partner CRUD
  setActivePartnerRestaurantId: (id: string) => void;
  addMenuItem: (
    item: Omit<MenuItem, 'id'>
  ) => { ok: boolean; message?: string };
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => { ok: boolean; message?: string };
  deleteMenuItem: (id: string) => void;
  toggleMenuItemAvailability: (id: string) => void;
  updateRestaurantProfile: (id: string, patch: Partial<Restaurant>) => void;

  // Driver
  toggleDriverOnline: () => void;
  acceptDeliveryRequest: (orderId: string) => void;
  declineDeliveryRequest: (orderId: string) => void;

  // Reset
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setState((prev) => {
      const nextRestaurants = hydrateRestaurants(prev.restaurants);
      const nextMenu = hydrateMenuPromos(prev.menuItems);
      if (
        nextRestaurants.length === prev.restaurants.length &&
        nextMenu.length === prev.menuItems.length &&
        prev.menuItems.some((item) => Boolean(item.discountPercent))
      ) {
        return prev;
      }
      return {
        ...prev,
        restaurants: nextRestaurants,
        menuItems: nextMenu,
      };
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const selectedAddress = useMemo(() => {
    return (
      state.savedAddresses.find((a) => a.id === state.selectedAddressId) ??
      state.savedAddresses[0]
    );
  }, [state.savedAddresses, state.selectedAddressId]);

  const cartRestaurant = useMemo(() => {
    if (!state.cartRestaurantId) return null;
    return state.restaurants.find((r) => r.id === state.cartRestaurantId) ?? null;
  }, [state.cartRestaurantId, state.restaurants]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [state.cart]
  );

  const cartSubtotalIdr = useMemo(
    () =>
      state.cart.reduce(
        (sum, entry) => sum + entry.menuItem.priceIdr * entry.quantity,
        0
      ),
    [state.cart]
  );

  const rawDeliveryFeeIdr = useMemo(() => {
    if (state.cart.length === 0) return 0;
    const dist = cartRestaurant?.distanceFromUmnKm ?? selectedAddress.distanceKm;
    return computeDeliveryFee(dist, state.fulfillmentMode);
  }, [state.cart.length, cartRestaurant, selectedAddress.distanceKm, state.fulfillmentMode]);

  const promoEvaluation = useMemo(() => {
    if (!state.appliedPromoCode || state.cart.length === 0) {
      return { discountIdr: 0, freeDelivery: false };
    }
    const staticOffer = PROMO_OFFERS.find(
      (p) => p.code.toUpperCase() === state.appliedPromoCode?.toUpperCase()
    );
    if (staticOffer) {
      if (cartSubtotalIdr < staticOffer.minSubtotalIdr) return { discountIdr: 0, freeDelivery: false };
      return { discountIdr: staticOffer.discountIdr, freeDelivery: Boolean(staticOffer.freeDelivery) };
    }
    const offer = state.seasonalPromos.find(p => p.code === state.appliedPromoCode && isPromoAvailable(p));
    if (!offer || cartSubtotalIdr < offer.minSubtotalIdr) {
      return { discountIdr: 0, freeDelivery: false };
    }
    return {
      discountIdr: offer.kind === 'percent'
        ? Math.round(cartSubtotalIdr * (offer.discountPercent ?? 0) / 100)
        : offer.kind === 'fixed' ? offer.discountIdr ?? 0 : 0,
      freeDelivery: offer.kind === 'free_delivery',
    };
  }, [state.appliedPromoCode, state.cart.length, state.seasonalPromos, cartSubtotalIdr]);

  const cartDeliveryFeeIdr = promoEvaluation.freeDelivery ? 0 : rawDeliveryFeeIdr;
  const cartDiscountIdr = Math.min(promoEvaluation.discountIdr, cartSubtotalIdr);
  const cartTotalIdr = Math.max(
    0,
    cartSubtotalIdr + cartDeliveryFeeIdr - cartDiscountIdr
  );

  const completeIntro = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedIntro: true }));
  }, []);

  const login = useCallback(
    (email: string, _password: string, role: UserRole) => {
      const demo = DEMO_ACCOUNTS[role];
      const cleanName = email.split('@')[0]?.replace(/[._-]+/g, ' ').trim();
      const displayName = cleanName
        ? cleanName.replace(/\b\w/g, (c) => c.toUpperCase())
        : demo.name;
      setState((prev) => ({
        ...prev,
        hasCompletedIntro: true,
        user: {
          ...demo,
          id: `user-${Date.now()}`,
          email: email.trim() || demo.email,
          name: email.includes('demo') || !cleanName ? demo.name : displayName,
          role,
        },
      }));
      showToast(`Signed in as ${displayName || demo.name}`);
    },
    [showToast]
  );

  const loginWithPhone = useCallback(
    (countryCode: string, phone: string, role: UserRole) => {
      const demo = DEMO_ACCOUNTS[role];
      setState((prev) => ({
        ...prev,
        hasCompletedIntro: true,
        user: {
          ...demo,
          phone: `${countryCode} ${phone.trim() || '812-0000-0000'}`,
          role,
        },
      }));
      showToast(`Verified ${countryCode} ${phone.trim() || 'demo number'}`);
    },
    [showToast]
  );

  const register = useCallback(
    (name: string, email: string, phone: string, role: UserRole) => {
      const demo = DEMO_ACCOUNTS[role];
      setState((prev) => ({
        ...prev,
        hasCompletedIntro: true,
        user: {
          ...demo,
          id: `user-${Date.now()}`,
          name: name.trim() || demo.name,
          email: email.trim() || demo.email,
          phone: phone.trim() || demo.phone,
          role,
        },
      }));
      showToast(`Welcome to Healthtake, ${name.trim() || demo.name}!`);
    },
    [showToast]
  );

  const switchDemoRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({
        ...prev,
        user: DEMO_ACCOUNTS[role],
      }));
    },
    []
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, user: null }));
    showToast('Signed out');
  }, [showToast]);

  const setFulfillmentMode = useCallback((mode: FulfillmentMode) => {
    setState((prev) => ({ ...prev, fulfillmentMode: mode }));
  }, []);

  const selectAddress = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, selectedAddressId: id }));
      const found = state.savedAddresses.find((a) => a.id === id);
      if (found) showToast(`Location set to ${found.label}`);
    },
    [state.savedAddresses, showToast]
  );

  const addSavedAddress = useCallback(
    (label: string, address: string, distanceKm: number) => {
      const boundedDistance = Math.min(2, Math.max(0.1, Number(distanceKm.toFixed(1))));
      const next: SavedAddress = {
        id: `addr-${Date.now()}`,
        label: label.trim(),
        address: address.trim(),
        distanceKm: boundedDistance,
      };
      setState((prev) => ({
        ...prev,
        savedAddresses: [next, ...prev.savedAddresses],
        selectedAddressId: next.id,
      }));
      showToast(`Saved "${next.label}" within UMN service zone`);
    },
    [showToast]
  );

  const removeSavedAddress = useCallback((id: string) => {
    setState((prev) => {
      if (prev.savedAddresses.length <= 1) return prev;
      const filtered = prev.savedAddresses.filter((a) => a.id !== id);
      const nextSelected =
        prev.selectedAddressId === id ? filtered[0].id : prev.selectedAddressId;
      return {
        ...prev,
        savedAddresses: filtered,
        selectedAddressId: nextSelected,
      };
    });
  }, []);

  const toggleFavorite = useCallback((restaurantId: string) => {
    setState((prev) => {
      const exists = prev.favoriteRestaurantIds.includes(restaurantId);
      return {
        ...prev,
        favoriteRestaurantIds: exists
          ? prev.favoriteRestaurantIds.filter((id) => id !== restaurantId)
          : [...prev.favoriteRestaurantIds, restaurantId],
      };
    });
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      quantity = 1,
      notes?: string,
      replaceExistingCart = false
    ): AddCartResult => {
      if (!item.isAvailable) {
        showToast('This dish is currently sold out');
        return { ok: false };
      }

      if (
        state.cart.length > 0 &&
        state.cartRestaurantId &&
        state.cartRestaurantId !== item.restaurantId &&
        !replaceExistingCart
      ) {
        const existingName =
          state.restaurants.find((r) => r.id === state.cartRestaurantId)?.name ??
          'another kitchen';
        return {
          ok: false,
          needsSwitchConfirm: true,
          existingRestaurantName: existingName,
        };
      }

      setState((prev) => {
        const baseCart =
          prev.cartRestaurantId && prev.cartRestaurantId !== item.restaurantId
            ? []
            : prev.cart;
        const existingIndex = baseCart.findIndex((c) => c.menuItem.id === item.id);
        let nextCart: CartItem[];
        if (existingIndex >= 0) {
          nextCart = baseCart.map((entry, idx) =>
            idx === existingIndex
              ? {
                  ...entry,
                  quantity: entry.quantity + quantity,
                  notes: notes !== undefined ? notes : entry.notes,
                }
              : entry
          );
        } else {
          nextCart = [...baseCart, { menuItem: item, quantity, notes }];
        }
        return {
          ...prev,
          cart: nextCart,
          cartRestaurantId: item.restaurantId,
        };
      });

      showToast(`Added ${quantity}× ${item.name}`);
      return { ok: true };
    },
    [state.cart.length, state.cartRestaurantId, state.restaurants, showToast]
  );

  const updateCartQty = useCallback((menuItemId: string, delta: number) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((entry) =>
          entry.menuItem.id === menuItemId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0);
      return {
        ...prev,
        cart: nextCart,
        cartRestaurantId: nextCart.length > 0 ? prev.cartRestaurantId : null,
      };
    });
  }, []);

  const removeFromCart = useCallback((menuItemId: string) => {
    setState((prev) => {
      const nextCart = prev.cart.filter((entry) => entry.menuItem.id !== menuItemId);
      return {
        ...prev,
        cart: nextCart,
        cartRestaurantId: nextCart.length > 0 ? prev.cartRestaurantId : null,
      };
    });
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cart: [],
      cartRestaurantId: null,
      appliedPromoCode: null,
    }));
  }, []);

  const applyPromoCode = useCallback(
    (code: string | null): { ok: boolean; message: string } => {
      if (!code || !code.trim()) {
        setState((prev) => ({ ...prev, appliedPromoCode: null }));
        return { ok: true, message: 'Promo removed' };
      }
      const normalized = code.trim().toUpperCase();
      const staticOffer = PROMO_OFFERS.find((p) => p.code === normalized);
      const seasonalOffer = state.seasonalPromos.find(p => p.code === normalized);
      if (!staticOffer && !seasonalOffer) {
        return { ok: false, message: 'Promo code not found. Check the code and try again.' };
      }
      if (seasonalOffer && !isPromoAvailable(seasonalOffer)) {
        return { ok: false, message: 'This promotion is not currently available.' };
      }
      const minSubtotalIdr = staticOffer?.minSubtotalIdr ?? seasonalOffer?.minSubtotalIdr ?? 0;
      if (cartSubtotalIdr > 0 && cartSubtotalIdr < minSubtotalIdr) {
        return {
          ok: false,
          message: `${normalized} requires min. subtotal Rp ${minSubtotalIdr.toLocaleString('id-ID')}.`,
        };
      }
      setState((prev) => ({ ...prev, appliedPromoCode: normalized }));
      showToast(`Promo ${normalized} applied!`);
      return { ok: true, message: `${normalized} applied to your order.` };
    },
    [cartSubtotalIdr, showToast, state.seasonalPromos]
  );

  const saveSeasonalPromo = useCallback((promo: SeasonalPromo): { ok: boolean; message: string } => {
    const title = promo.title.trim();
    const code = promo.code.trim().toUpperCase();
    if (!title || !/^[A-Z0-9_-]{3,20}$/.test(code)) return { ok: false, message: 'Add a title and a 3–20 character code using letters, numbers, _ or -.' };
    if (!promo.startsAt || !promo.endsAt || promo.endsAt < promo.startsAt) return { ok: false, message: 'End date must be on or after the start date.' };
    if (promo.kind === 'fixed' && (!promo.discountIdr || promo.discountIdr < 1000)) return { ok: false, message: 'Fixed discounts must be at least Rp 1.000.' };
    if (promo.kind === 'percent' && (!promo.discountPercent || promo.discountPercent < 1 || promo.discountPercent > 100)) return { ok: false, message: 'Percentage discounts must be between 1% and 100%.' };
    const duplicate = state.seasonalPromos.some(p => p.code === code && p.id !== promo.id) || PROMO_OFFERS.some(p => p.code === code);
    if (duplicate) return { ok: false, message: 'That promo code is already in use.' };
    const next = { ...promo, title, code, description: promo.description.trim(), season: promo.season.trim() };
    setState(prev => ({
      ...prev,
      seasonalPromos: prev.seasonalPromos.some(p => p.id === next.id)
        ? prev.seasonalPromos.map(p => p.id === next.id ? next : p)
        : [next, ...prev.seasonalPromos],
    }));
    showToast(`${title} saved`);
    return { ok: true, message: 'Promotion saved successfully.' };
  }, [showToast, state.seasonalPromos]);

  const deleteSeasonalPromo = useCallback((id: string) => {
    setState(prev => {
      const code = prev.seasonalPromos.find(p => p.id === id)?.code;
      return { ...prev, seasonalPromos: prev.seasonalPromos.filter(p => p.id !== id), appliedPromoCode: prev.appliedPromoCode === code ? null : prev.appliedPromoCode };
    });
    showToast('Promotion deleted');
  }, [showToast]);

  const toggleSeasonalPromo = useCallback((id: string) => {
    setState(prev => ({ ...prev, seasonalPromos: prev.seasonalPromos.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p) }));
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order | null => {
      if (state.cart.length === 0 || !cartRestaurant) return null;

      const orderNumber = 1044 + state.orders.length;
      const newOrder: Order = {
        id: `HT-${orderNumber}`,
        customerName: state.user?.name ?? 'UMN Student',
        restaurantId: cartRestaurant.id,
        restaurantName: cartRestaurant.name,
        pickupAddress: cartRestaurant.address,
        fulfillmentMode: state.fulfillmentMode,
        status: 'pending',
        deliveryAddress:
          state.fulfillmentMode === 'pickup'
            ? `Self-Pickup at ${cartRestaurant.name}`
            : selectedAddress.address,
        notes: input.notes?.trim() || undefined,
        paymentMethod: input.paymentMethod,
        items: state.cart.map((entry) => ({
          menuItemId: entry.menuItem.id,
          name: entry.menuItem.name,
          quantity: entry.quantity,
          unitPriceIdr: entry.menuItem.priceIdr,
          notes: entry.notes,
        })),
        subtotalIdr: cartSubtotalIdr,
        deliveryFeeIdr: cartDeliveryFeeIdr,
        discountIdr: cartDiscountIdr,
        promoCode: state.appliedPromoCode ?? undefined,
        totalIdr: cartTotalIdr,
        createdAt: `Today, ${new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })} WIB`,
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        cart: [],
        cartRestaurantId: null,
        appliedPromoCode: null,
      }));
      showToast(`Order #${newOrder.id} sent to ${cartRestaurant.name}`);
      return newOrder;
    },
    [
      state.cart,
      state.orders.length,
      state.user?.name,
      state.fulfillmentMode,
      state.appliedPromoCode,
      cartRestaurant,
      selectedAddress.address,
      cartSubtotalIdr,
      cartDeliveryFeeIdr,
      cartDiscountIdr,
      cartTotalIdr,
      showToast,
    ]
  );

  const updateOrderStatus = useCallback(
    (
      orderId: string,
      status: OrderStatus,
      extra?: Partial<Pick<Order, 'driverName' | 'driverVehicle' | 'driverPlate'>>
    ) => {
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        const wasDelivered = target?.status === 'delivered';
        const newlyDelivered = !wasDelivered && status === 'delivered';

        const nextOrders = prev.orders.map((order) =>
          order.id === orderId ? { ...order, status, ...extra } : order
        );

        const nextDriver =
          newlyDelivered && target
            ? {
                ...prev.driver,
                completedDeliveries: prev.driver.completedDeliveries + 1,
                earningsTodayIdr:
                  prev.driver.earningsTodayIdr + Math.max(4000, target.deliveryFeeIdr),
              }
            : prev.driver;

        return {
          ...prev,
          orders: nextOrders,
          driver: nextDriver,
        };
      });
    },
    []
  );

  const advanceOrderStep = useCallback(
    (orderId: string) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return;
      const idx = ORDER_STATUS_FLOW.indexOf(order.status);
      if (idx < 0 || idx >= ORDER_STATUS_FLOW.length - 1) return;
      const nextStatus = ORDER_STATUS_FLOW[idx + 1];
      const extra =
        nextStatus === 'driver_assigned' && !order.driverName
          ? {
              driverName: state.driver.name,
              driverVehicle: state.driver.vehicle,
              driverPlate: state.driver.plateNumber,
            }
          : undefined;
      updateOrderStatus(orderId, nextStatus, extra);
      showToast(`Order #${orderId} → ${nextStatus.replace(/_/g, ' ')}`);
    },
    [state.orders, state.driver, updateOrderStatus, showToast]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      updateOrderStatus(orderId, 'cancelled');
      showToast(`Order #${orderId} cancelled`);
    },
    [updateOrderStatus, showToast]
  );

  const submitReview = useCallback(
    (
      orderId: string,
      restaurantId: string,
      rating: 1 | 2 | 3 | 4 | 5,
      comment: string
    ) => {
      const review: Review = {
        id: `rev-${Date.now()}`,
        orderId,
        restaurantId,
        authorName: state.user?.name ?? 'UMN Student',
        rating,
        comment: comment.trim() || 'Fresh and healthy meal!',
        createdAt: 'Just now',
      };

      setState((prev) => {
        const nextReviews = [review, ...prev.reviews];
        const nextOrders = prev.orders.map((o) =>
          o.id === orderId ? { ...o, reviewed: true } : o
        );
        const nextRestaurants = prev.restaurants.map((r) => {
          if (r.id !== restaurantId) return r;
          const totalRatingPoints = r.rating * r.reviewCount + rating;
          const nextCount = r.reviewCount + 1;
          return {
            ...r,
            reviewCount: nextCount,
            rating: Number((totalRatingPoints / nextCount).toFixed(1)),
          };
        });
        return {
          ...prev,
          reviews: nextReviews,
          orders: nextOrders,
          restaurants: nextRestaurants,
        };
      });
      showToast('Thank you for rating your healthy meal!');
    },
    [state.user?.name, showToast]
  );

  const setActivePartnerRestaurantId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activePartnerRestaurantId: id }));
  }, []);

  const containsDisallowedFastFood = (name: string, description: string) => {
    const text = `${name} ${description}`.toLowerCase();
    return DISALLOWED_FAST_FOOD_KEYWORDS.find((kw) => text.includes(kw));
  };

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id'>): { ok: boolean; message?: string } => {
      const blocked = containsDisallowedFastFood(item.name, item.description);
      if (blocked) {
        return {
          ok: false,
          message: `Blocked by Healthtake Policy: "${blocked}" is not permitted on our healthy-only platform.`,
        };
      }
      const next: MenuItem = {
        ...item,
        id: `item-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        menuItems: [next, ...prev.menuItems],
      }));
      showToast(`Added "${next.name}" to menu`);
      return { ok: true };
    },
    [showToast]
  );

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<MenuItem>): { ok: boolean; message?: string } => {
      const blocked = containsDisallowedFastFood(patch.name ?? '', patch.description ?? '');
      if (blocked) {
        return {
          ok: false,
          message: `Blocked by Healthtake Policy: "${blocked}" is not permitted.`,
        };
      }
      setState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      showToast('Menu item updated');
      return { ok: true };
    },
    [showToast]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        menuItems: prev.menuItems.filter((m) => m.id !== id),
      }));
      showToast('Menu item removed');
    },
    [showToast]
  );

  const toggleMenuItemAvailability = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) =>
        m.id === id ? { ...m, isAvailable: !m.isAvailable } : m
      ),
    }));
  }, []);

  const updateRestaurantProfile = useCallback(
    (id: string, patch: Partial<Restaurant>) => {
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
      showToast('Kitchen profile updated');
    },
    [showToast]
  );

  const toggleDriverOnline = useCallback(() => {
    setState((prev) => {
      const nextOnline = !prev.driver.isOnline;
      showToast(nextOnline ? 'Driver status: Online' : 'Driver status: Offline');
      return {
        ...prev,
        driver: { ...prev.driver, isOnline: nextOnline },
      };
    });
  }, [showToast]);

  const acceptDeliveryRequest = useCallback(
    (orderId: string) => {
      updateOrderStatus(orderId, 'driver_assigned', {
        driverName: state.driver.name,
        driverVehicle: state.driver.vehicle,
        driverPlate: state.driver.plateNumber,
      });
      showToast(`Accepted delivery #${orderId}`);
    },
    [state.driver.name, state.driver.vehicle, state.driver.plateNumber, updateOrderStatus, showToast]
  );

  const declineDeliveryRequest = useCallback(
    (orderId: string) => {
      setState((prev) => ({
        ...prev,
        declinedOrderIds: [...prev.declinedOrderIds, orderId],
      }));
      showToast(`Skipped request #${orderId}`);
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = getInitialPersistedState();
    setState(fresh);
    showToast('Demo data restored to defaults');
  }, [showToast]);

  const value: AppContextValue = {
    user: state.user,
    hasCompletedIntro: state.hasCompletedIntro,
    fulfillmentMode: state.fulfillmentMode,
    savedAddresses: state.savedAddresses,
    selectedAddress,
    favoriteRestaurantIds: state.favoriteRestaurantIds,
    restaurants: state.restaurants,
    menuItems: state.menuItems,
    cart: state.cart,
    cartRestaurant,
    cartCount,
    cartSubtotalIdr,
    cartDeliveryFeeIdr,
    cartDiscountIdr,
    cartTotalIdr,
    appliedPromoCode: state.appliedPromoCode,
    seasonalPromos: state.seasonalPromos,
    orders: state.orders,
    reviews: state.reviews,
    driver: state.driver,
    declinedOrderIds: state.declinedOrderIds,
    activePartnerRestaurantId: state.activePartnerRestaurantId,
    toast,
    showToast,
    dismissToast,
    completeIntro,
    login,
    loginWithPhone,
    register,
    switchDemoRole,
    logout,
    setFulfillmentMode,
    selectAddress,
    addSavedAddress,
    removeSavedAddress,
    toggleFavorite,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
    saveSeasonalPromo,
    deleteSeasonalPromo,
    toggleSeasonalPromo,
    placeOrder,
    updateOrderStatus,
    advanceOrderStep,
    cancelOrder,
    submitReview,
    setActivePartnerRestaurantId,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
    updateRestaurantProfile,
    toggleDriverOnline,
    acceptDeliveryRequest,
    declineDeliveryRequest,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
