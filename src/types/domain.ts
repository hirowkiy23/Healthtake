export type UserRole = 'customer' | 'restaurant_partner' | 'driver';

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
  imageUrl?: string;
  nutrition?: NutritionInfo;
  isAvailable: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  distanceFromUmnKm: number;
  estimatedDeliveryMinutes: number;
  minimumOrderIdr: number;
  rating: number;
  address: string;
  isOpen: boolean;
  isSample: true;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  driverName?: string;
  status: OrderStatus;
  deliveryAddress: string;
  notes?: string;
  paymentMethod: 'QRIS' | 'Cash on Delivery' | 'E-Wallet';
  items: Array<{
    name: string;
    quantity: number;
    unitPriceIdr: number;
  }>;
  subtotalIdr: number;
  deliveryFeeIdr: number;
  totalIdr: number;
  createdAt: string;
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
