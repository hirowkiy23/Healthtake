import type { FoodCategory, OrderStatus } from '@/types/domain';

export const UMN_LOCATION = {
  name: 'Universitas Multimedia Nusantara (UMN), Gading Serpong',
  shortName: 'UMN Gading Serpong',
  lat: -6.2564,
  lng: 106.6184,
} as const;

export const SERVICE_RADIUS_KM = 2;

export const ALLOWED_CATEGORIES: readonly FoodCategory[] = [
  'Healthy Indonesian',
  'Balanced Warteg',
  'Grilled Chicken & Fish',
  'Rice Bowls',
  'Fresh Salads',
  'Healthy Soups',
  'Fresh Fruit & Low-Sugar',
  'Whole-Food Meals',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  finding_driver: 'Finding Driver',
  driver_assigned: 'Driver Assigned',
  picked_up: 'Picked Up',
  on_the_way: 'On the Way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
