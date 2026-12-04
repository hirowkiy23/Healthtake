export type UserRole = 'customer' | 'driver' | 'restaurant_owner' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type DriverApprovalStatus = 'pending' | 'approved' | 'rejected';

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
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminUser extends Profile {
  orders?: AdminOrderSummary[];
}

export interface AdminOrderSummary {
  id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  restaurant_id: string;
  restaurants?: { name: string };
}

export interface DriverProfile {
  id: string;
  user_id: string;
  is_available: boolean;
  approval_status: DriverApprovalStatus;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; phone: string | null; account_status: AccountStatus };
}

export interface AdminOrder {
  id: string;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  delivery_address: string;
  created_at: string;
  updated_at: string;
  customer_id: string;
  restaurant_id: string;
  driver_id: string | null;
  profiles?: { full_name: string | null; phone: string | null };
  restaurants?: { name: string; address: string };
  driver_profiles?: { user_id: string; profiles?: { full_name: string | null; phone: string | null } };
}

export interface AdminOrderDetail extends AdminOrder {
  items: OrderItem[];
  status_history: OrderStatusHistory[];
}

export interface OrderItem {
  id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  created_at: string;
}

export interface OrderStatusHistory {
  id: string;
  status: OrderStatus;
  changed_by: string | null;
  created_at: string;
}
