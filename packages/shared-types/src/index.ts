/**
 * Canonical domain types shared across the backend and (later) the
 * customer-ios, driver-ios, and restaurant-web applications.
 *
 * These mirror the Supabase schema. Database enums are string unions so they
 * are usable from plain TypeScript clients without a Postgres dependency.
 */

export type UserRole = 'customer' | 'driver' | 'restaurant_owner' | 'admin';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export type PaymentMethod = 'cash_on_delivery' | 'online';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Restaurant {
  id: string;
  owner_id: string | null;
  name: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  is_open: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  id: string;
  user_id: string;
  is_available: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  restaurant_id: string;
  driver_id: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  delivery_address: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  created_at: string;
  updated_at: string;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  changed_by: string | null;
  created_at: string;
}

export interface CreateOrderItemInput {
  menu_item_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  customer_id: string;
  restaurant_id: string;
  items: CreateOrderItemInput[];
  delivery_address: string;
  delivery_latitude?: number | null;
  delivery_longitude?: number | null;
  payment_method?: PaymentMethod;
}
