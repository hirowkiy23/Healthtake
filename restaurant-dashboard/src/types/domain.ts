// Domain models matching the Sprint 1 Supabase schema (snake_case wire format).

export type UserRole = 'customer' | 'driver' | 'restaurant_owner' | 'admin';

export type OrderStatus =
  | 'pending_payment'
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'finding_driver'
  | 'driver_assigned'
  | 'arrived_at_restaurant'
  | 'picked_up'
  | 'on_the_way'
  | 'arrived'
  | 'delivery_failed'
  | 'refund_pending'
  | 'refunded'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export interface Profile {
  id: string;
  full_name: string;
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

export interface OrderItem {
  id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customer_id: string;
  restaurant_id: string;
  driver_id?: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  delivery_address: string;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
  profiles?: { full_name: string; phone: string | null } | null;
}
