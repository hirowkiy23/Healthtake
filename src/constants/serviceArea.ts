import type { FoodCategory, OrderStatus, SavedAddress } from '@/types/domain';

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

export const CUSTOMER_FILTER_CATEGORIES: readonly FoodCategory[] = [
  'Balanced Warteg',
  'Fresh Salads',
  'Healthy Soups',
  'Fresh Fruit & Low-Sugar',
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

export const UMN_PRESET_ADDRESSES: readonly SavedAddress[] = [
  {
    id: 'addr-umn-b',
    label: 'UMN Gedung B Lobby',
    address: 'Jl. Scientia Boulevard, Gedung B Lobby, UMN Gading Serpong',
    distanceKm: 0.1,
    isDefault: true,
  },
  {
    id: 'addr-umn-nmt',
    label: 'UMN New Media Tower',
    address: 'New Media Tower Main Gate, UMN Gading Serpong',
    distanceKm: 0.2,
  },
  {
    id: 'addr-alloggio',
    label: 'Cluster Alloggio Timur',
    address: 'Cluster Alloggio Timur No. 21, Gading Serpong',
    distanceKm: 0.7,
  },
  {
    id: 'addr-dorm',
    label: 'UMN Student Dormitory',
    address: 'Scientia Residences / UMN Dorm Lobby, Gading Serpong',
    distanceKm: 0.5,
  },
  {
    id: 'addr-sqp',
    label: 'Scientia Square Park',
    address: 'Scientia Square Park South Gate, Gading Serpong',
    distanceKm: 0.9,
  },
  {
    id: 'addr-sdc',
    label: 'Summarecon Digital Center',
    address: 'SDC Building Main Drop-off, Jl. Scientia Boulevard',
    distanceKm: 1.1,
  },
  {
    id: 'addr-mtown',
    label: 'Apartemen M-Town Residence',
    address: 'M-Town Residence Tower Carmel Lobby, Gading Serpong',
    distanceKm: 1.6,
  },
];

export interface CategoryUiMeta {
  shortLabel: string;
  bgTint: string;
  iconName:
    | 'utensils'
    | 'leaf'
    | 'flame'
    | 'bowl'
    | 'salad'
    | 'soup'
    | 'citrus'
    | 'sparkles';
}

export const CATEGORY_UI_META: Record<FoodCategory, CategoryUiMeta> = {
  'Healthy Indonesian': {
    shortLabel: 'Indonesian',
    bgTint: '#EEF6EE',
    iconName: 'leaf',
  },
  'Balanced Warteg': {
    shortLabel: 'Warteg',
    bgTint: '#F6F4EE',
    iconName: 'utensils',
  },
  'Grilled Chicken & Fish': {
    shortLabel: 'Grilled',
    bgTint: '#F7EFEA',
    iconName: 'flame',
  },
  'Rice Bowls': {
    shortLabel: 'Rice Bowls',
    bgTint: '#EDF5F0',
    iconName: 'bowl',
  },
  'Fresh Salads': {
    shortLabel: 'Salads',
    bgTint: '#EAF6EC',
    iconName: 'salad',
  },
  'Healthy Soups': {
    shortLabel: 'Soups',
    bgTint: '#F3F4EC',
    iconName: 'soup',
  },
  'Fresh Fruit & Low-Sugar': {
    shortLabel: 'Fresh Drinks',
    bgTint: '#F8F0F0',
    iconName: 'citrus',
  },
  'Whole-Food Meals': {
    shortLabel: 'Whole Food',
    bgTint: '#EEF3F0',
    iconName: 'sparkles',
  },
};

export interface PromoOffer {
  code: string;
  title: string;
  subtitle: string;
  discountIdr: number;
  minSubtotalIdr: number;
  freeDelivery?: boolean;
}

export const PROMO_OFFERS: readonly PromoOffer[] = [
  {
    code: 'UMNSEHAT',
    title: 'Rp 15.000 off',
    subtitle: 'Min. order Rp 30.000 · UMN Student Promo',
    discountIdr: 15000,
    minSubtotalIdr: 30000,
  },
  {
    code: 'HEALTHYFREE',
    title: 'Free Delivery',
    subtitle: 'Free delivery within 2 km of UMN',
    discountIdr: 0,
    minSubtotalIdr: 20000,
    freeDelivery: true,
  },
];

export const DISALLOWED_FAST_FOOD_KEYWORDS: readonly string[] = [
  'mcdonald',
  'kfc',
  'burger king',
  'pizza hut',
  'fried fries',
  'french fries',
  'soda',
  'cola',
  'boba extra sugar',
  'deep fried',
  'junk food',
  'crispy skin',
  'donut',
];

export const COUNTRY_CODES = [
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' },
  { code: '+1', country: 'United States', flag: '🇺🇸' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
] as const;
