export type UserRole = 'customer' | 'restaurant_partner' | 'driver';

export interface SeasonalPromo {
  id: string;
  title: string;
  description: string;
  code: string;
  season: string;
  kind: 'fixed' | 'percent' | 'free_delivery';
  discountIdr?: number;
  discountPercent?: number;
  minSubtotalIdr: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  createdAt: string;
}

export type FulfillmentMode = 'delivery' | 'pickup';

export type FoodCategory =
  | 'Healthy Indonesian'
  | 'Balanced Warteg'
  | 'Grilled Chicken & Fish'
  | 'Rice Bowls'
  | 'Fresh Salads'
  | 'Healthy Soups'
  | 'Fresh Fruit & Low-Sugar'
  | 'Whole-Food Meals';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'finding_driver'
  | 'driver_assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export const ORDER_STATUS_FLOW: readonly OrderStatus[] = [
  'pending',
  'accepted',
  'preparing',
  'ready_for_pickup',
  'finding_driver',
  'driver_assigned',
  'picked_up',
  'on_the_way',
  'delivered',
];

export interface NutritionInfo {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: FoodCategory;
  priceIdr: number;
  originalPriceIdr?: number;
  discountPercent?: number;
  imageUrl?: string;
  nutrition?: NutritionInfo;
  tags?: string[];
  isAvailable: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  coverImageUrl: string;
  promoTag?: string;
  distanceFromUmnKm: number;
  estimatedDeliveryMinutes: number;
  minimumOrderIdr: number;
  deliveryFeeIdr: number;
  rating: number;
  reviewCount: number;
  address: string;
  isOpen: boolean;
  featured?: boolean;
  supportsMealBuilder?: boolean;
  isSample: true;
}

export type BuilderSlot = 'base' | 'protein' | 'veggie' | 'side' | 'sambal';

export interface MealBuilderOption {
  id: string;
  slot: BuilderSlot;
  name: string;
  subtitle: string;
  priceIdr: number;
  imageUrl: string;
  nutrition: NutritionInfo;
  badge?: string;
}

export interface MealPreset {
  id: string;
  name: string;
  tagline: string;
  optionIds: string[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export type PaymentMethod = 'QRIS' | 'Cash on Delivery' | 'E-Wallet';

export interface Order {
  id: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  pickupAddress: string;
  driverName?: string;
  driverVehicle?: string;
  driverPlate?: string;
  fulfillmentMode: FulfillmentMode;
  status: OrderStatus;
  deliveryAddress: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    menuItemId?: string;
    name: string;
    quantity: number;
    unitPriceIdr: number;
    notes?: string;
  }>;
  subtotalIdr: number;
  deliveryFeeIdr: number;
  discountIdr: number;
  promoCode?: string;
  totalIdr: number;
  createdAt: string;
  reviewed?: boolean;
}

export interface DriverProfile {
  id: string;
  name: string;
  vehicle: string;
  plateNumber: string;
  isOnline: boolean;
  completedDeliveries: number;
  earningsTodayIdr: number;
}

export interface Review {
  id: string;
  orderId: string;
  restaurantId: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  distanceKm: number;
  isDefault?: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  restaurantId?: string;
}
