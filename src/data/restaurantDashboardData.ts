import { SAMPLE_RESTAURANTS } from '@/data/sampleData';
import type { MenuItem, Order, Restaurant } from '@/types/domain';

export type HealthLabel =
  | 'High Protein'
  | 'Low Calorie'
  | 'Plant-Based'
  | 'Student Value';

export const HEALTH_LABELS: readonly HealthLabel[] = [
  'High Protein',
  'Low Calorie',
  'Plant-Based',
  'Student Value',
];

export interface RestaurantProfile extends Restaurant {
  openingHours: string;
}

export interface RestaurantMenuItem extends MenuItem {
  healthLabel: HealthLabel;
  soldCount: number;
}

export interface RestaurantOrder extends Order {
  isToday: boolean;
}

// TODO (Supabase): Ganti kredensial demo ini dengan Supabase Auth (`supabase.auth.signInWithPassword`)
// dan cek role `restaurant_partner` pada tabel `profiles`.
export const DEMO_RESTAURANT_AUTH = {
  email: 'bowlgreens@healthtake.demo',
  password: 'demo1234',
} as const;

const baseRestaurant =
  SAMPLE_RESTAURANTS.find((r) => r.id === 'sample-bowl-greens') ??
  SAMPLE_RESTAURANTS[0];

// TODO (Supabase): Ambil profil restoran aktif dari tabel `restaurants` berdasarkan `owner_id` user yang login.
export const INITIAL_RESTAURANT_PROFILE: RestaurantProfile = {
  ...baseRestaurant,
  address: 'Jl. Scientia Boulevard, Gading Serpong',
  openingHours: '08:00 – 20:00',
};

// TODO (Supabase): Ambil data penjualan 6 hari terakhir dari agregasi tabel `orders`.
export const PRIOR_SIX_DAYS_SALES: readonly number[] = [
  412000,
  530000,
  388000,
  610000,
  745000,
  820000,
];

export const WEEKLY_SALES_LABELS: readonly string[] = [
  'Sat',
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
];

// TODO (Supabase): Ambil daftar menu dari tabel `menu_items` dengan filter `restaurant_id`.
export const INITIAL_RESTAURANT_MENU: RestaurantMenuItem[] = [
  {
    id: 'item-bowl-1',
    restaurantId: baseRestaurant.id,
    name: 'UMN Protein Power Bowl',
    description:
      'Herb-grilled chicken breast, warm quinoa-rice blend, edamame, roasted sweet potato, and sesame dressing.',
    category: 'Rice Bowls',
    priceIdr: 24700,
    originalPriceIdr: 38000,
    discountPercent: 35,
    imageUrl: '/images/bowl-greens.jpg',
    nutrition: { calories: 520, proteinGrams: 42, carbsGrams: 52, fatGrams: 14 },
    tags: ['Best Seller', '42g Protein'],
    healthLabel: 'High Protein',
    isAvailable: true,
    soldCount: 128,
  },
  {
    id: 'item-bowl-2',
    restaurantId: baseRestaurant.id,
    name: 'Teriyaki Salmon & Edamame Brown Rice Bowl',
    description:
      'Pan-seared salmon fillet with low-sodium ginger glaze, steamed broccoli, edamame, and brown rice.',
    category: 'Rice Bowls',
    priceIdr: 42000,
    imageUrl: '/images/bowl-greens.jpg',
    nutrition: { calories: 540, proteinGrams: 36, carbsGrams: 49, fatGrams: 19 },
    tags: ['Omega-3', 'Whole Grain'],
    healthLabel: 'High Protein',
    isAvailable: true,
    soldCount: 74,
  },
  {
    id: 'item-bowl-3',
    restaurantId: baseRestaurant.id,
    name: 'Plant-Based Buddha Bowl',
    description:
      'Romaine, cherry tomatoes, seared organic tofu, sweet corn, roasted sweet potato, and sesame-lime dressing.',
    category: 'Whole-Food Meals',
    priceIdr: 21000,
    imageUrl: '/images/fresh-salad.jpg',
    nutrition: { calories: 380, proteinGrams: 16, carbsGrams: 38, fatGrams: 11 },
    tags: ['Vegan', 'High Fiber'],
    healthLabel: 'Plant-Based',
    isAvailable: true,
    soldCount: 51,
  },
];

// TODO (Supabase): Ambil pesanan dari tabel `orders` + `order_items` dan subscribe via Supabase Realtime.
export const INITIAL_RESTAURANT_ORDERS: RestaurantOrder[] = [
  {
    id: 'HT-1045',
    customerName: 'Salsa Wijaya',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'pending',
    deliveryAddress: 'UMN New Media Tower',
    paymentMethod: 'QRIS',
    items: [
      {
        name: 'Custom Plate: Nasi Merah + Dada Ayam Bakar',
        quantity: 1,
        unitPriceIdr: 25000,
      },
    ],
    subtotalIdr: 25000,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 30000,
    createdAt: '19:15',
    isToday: true,
  },
  {
    id: 'HT-1044',
    customerName: 'Rafi Pratama',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'pending',
    deliveryAddress: 'UMN Gedung B Lobby',
    notes: 'Less salt',
    paymentMethod: 'QRIS',
    items: [
      {
        menuItemId: 'item-bowl-1',
        name: 'UMN Protein Power Bowl',
        quantity: 2,
        unitPriceIdr: 24700,
      },
      {
        menuItemId: 'item-bowl-2',
        name: 'Teriyaki Salmon & Edamame Brown Rice Bowl',
        quantity: 1,
        unitPriceIdr: 42000,
      },
    ],
    subtotalIdr: 91400,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 96400,
    createdAt: '19:12',
    isToday: true,
  },
  {
    id: 'HT-1042',
    customerName: 'Nadia Putri',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'preparing',
    deliveryAddress: 'Cluster Alloggio Timur',
    paymentMethod: 'QRIS',
    items: [
      {
        menuItemId: 'item-bowl-1',
        name: 'UMN Protein Power Bowl',
        quantity: 1,
        unitPriceIdr: 24700,
      },
    ],
    subtotalIdr: 24700,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 29700,
    createdAt: '19:02',
    isToday: true,
  },
  {
    id: 'HT-1041',
    customerName: 'Raka Aditya',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'delivered',
    deliveryAddress: 'UMN Student Dormitory',
    paymentMethod: 'E-Wallet',
    items: [
      {
        menuItemId: 'item-bowl-2',
        name: 'Teriyaki Salmon & Edamame Brown Rice Bowl',
        quantity: 2,
        unitPriceIdr: 42000,
      },
    ],
    subtotalIdr: 84000,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 89000,
    createdAt: '12:48',
    isToday: true,
  },
  {
    id: 'HT-1037',
    customerName: 'Bella Hartono',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'delivered',
    deliveryAddress: 'Scientia Square Park',
    paymentMethod: 'QRIS',
    items: [
      {
        menuItemId: 'item-bowl-1',
        name: 'UMN Protein Power Bowl',
        quantity: 3,
        unitPriceIdr: 24700,
      },
    ],
    subtotalIdr: 74100,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 79100,
    createdAt: '11:30',
    isToday: true,
  },
  {
    id: 'HT-1035',
    customerName: 'Kevin Tan',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'delivered',
    deliveryAddress: 'UMN Gedung B Lobby',
    paymentMethod: 'QRIS',
    items: [
      {
        menuItemId: 'item-bowl-3',
        name: 'Plant-Based Buddha Bowl',
        quantity: 1,
        unitPriceIdr: 21000,
      },
    ],
    subtotalIdr: 21000,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 26000,
    createdAt: 'Yesterday 18:10',
    isToday: false,
  },
  {
    id: 'HT-1033',
    customerName: 'Maya Lestari',
    restaurantId: baseRestaurant.id,
    restaurantName: baseRestaurant.name,
    pickupAddress: baseRestaurant.address,
    fulfillmentMode: 'delivery',
    status: 'cancelled',
    deliveryAddress: 'Summarecon Digital Center',
    paymentMethod: 'E-Wallet',
    items: [
      {
        menuItemId: 'item-bowl-2',
        name: 'Teriyaki Salmon & Edamame Brown Rice Bowl',
        quantity: 1,
        unitPriceIdr: 42000,
      },
    ],
    subtotalIdr: 42000,
    deliveryFeeIdr: 5000,
    discountIdr: 0,
    totalIdr: 47000,
    createdAt: 'Yesterday 13:05',
    isToday: false,
  },
];
