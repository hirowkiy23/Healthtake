import type { DriverProfile, MenuItem, Order, Restaurant } from '@/types/domain';

/**
 * Sample restaurants strictly for UI/prototype demonstration within 1-2 km of UMN.
 * Marked `isSample: true` — not real commercial partnerships.
 */
export const SAMPLE_RESTAURANTS: readonly Restaurant[] = [
  {
    id: 'sample-warteg-sehat',
    name: 'Warteg Sehat Gading',
    description:
      'Sample balanced warteg offering steamed red rice, grilled tempeh, sautéed greens, and low-oil home-cooked dishes.',
    category: 'Balanced Warteg',
    distanceFromUmnKm: 0.6,
    estimatedDeliveryMinutes: 15,
    minimumOrderIdr: 15000,
    rating: 4.8,
    address: 'Jl. Scientia Square Utara No. 12, Gading Serpong (Sample)',
    isOpen: true,
    isSample: true,
  },
  {
    id: 'sample-bowl-greens',
    name: 'Bowl & Greens Serpong',
    description:
      'Sample macro-balanced rice bowls, grilled herb chicken, and crisp garden salads built for busy UMN students.',
    category: 'Rice Bowls',
    distanceFromUmnKm: 1.1,
    estimatedDeliveryMinutes: 20,
    minimumOrderIdr: 25000,
    rating: 4.9,
    address: 'Ruko Boulevard Alloggio No. 8, Gading Serpong (Sample)',
    isOpen: true,
    isSample: true,
  },
  {
    id: 'sample-dapur-bakar',
    name: 'Dapur Bakar Nusantara',
    description:
      'Sample charcoal-grilled chicken breast, dory, and clear traditional Indonesian vegetable soups with natural spices.',
    category: 'Grilled Chicken & Fish',
    distanceFromUmnKm: 1.5,
    estimatedDeliveryMinutes: 25,
    minimumOrderIdr: 20000,
    rating: 4.7,
    address: 'Jl. Boulevard Gading Serpong Blok M5 (Sample)',
    isOpen: true,
    isSample: true,
  },
];

export const SAMPLE_MENU_ITEMS: readonly MenuItem[] = [
  {
    id: 'item-warteg-1',
    restaurantId: 'sample-warteg-sehat',
    name: 'Paket Nasi Merah Ayam Suwir & Tumis Buncis',
    description:
      'Steamed red rice with shredded spiced chicken breast, garlic green beans, and baked tempeh.',
    category: 'Balanced Warteg',
    priceIdr: 24000,
    nutrition: { calories: 460, proteinGrams: 34, carbsGrams: 48, fatGrams: 12 },
    isAvailable: true,
  },
  {
    id: 'item-warteg-2',
    restaurantId: 'sample-warteg-sehat',
    name: 'Sayur Asem Segar & Ikan Kembung Panggang',
    description:
      'Tamarind vegetable soup served with grilled mackerel and fresh sambal tomat.',
    category: 'Healthy Indonesian',
    priceIdr: 27000,
    nutrition: { calories: 410, proteinGrams: 31, carbsGrams: 38, fatGrams: 14 },
    isAvailable: true,
  },
  {
    id: 'item-bowl-1',
    restaurantId: 'sample-bowl-greens',
    name: 'UMN Protein Power Bowl',
    description:
      'Herb-grilled chicken breast, warm quinoa-rice blend, edamame, roasted sweet potato, and sesame dressing.',
    category: 'Rice Bowls',
    priceIdr: 38000,
    nutrition: { calories: 520, proteinGrams: 42, carbsGrams: 52, fatGrams: 14 },
    isAvailable: true,
  },
  {
    id: 'item-bowl-2',
    restaurantId: 'sample-bowl-greens',
    name: 'Garden Crunch Tofu Salad + Infused Citrus',
    description:
      'Romaine, cherry tomatoes, cucumber, seared organic tofu, and unsweetened lemon-mint water.',
    category: 'Fresh Salads',
    priceIdr: 32000,
    nutrition: { calories: 310, proteinGrams: 19, carbsGrams: 26, fatGrams: 13 },
    isAvailable: true,
  },
  {
    id: 'item-bakar-1',
    restaurantId: 'sample-dapur-bakar',
    name: 'Dada Ayam Bakar Madu Jeruk Limau',
    description:
      'Skinless grilled chicken breast glazed lightly with lime and pure honey, paired with lalapan.',
    category: 'Grilled Chicken & Fish',
    priceIdr: 34000,
    nutrition: { calories: 430, proteinGrams: 39, carbsGrams: 34, fatGrams: 11 },
    isAvailable: true,
  },
  {
    id: 'item-bakar-2',
    restaurantId: 'sample-dapur-bakar',
    name: 'Sop Ikan Kuah Bening Kemangi',
    description:
      'Light aromatic clear fish soup with basil, ginger, tomatoes, and steamed brown rice.',
    category: 'Healthy Soups',
    priceIdr: 36000,
    nutrition: { calories: 390, proteinGrams: 33, carbsGrams: 40, fatGrams: 9 },
    isAvailable: true,
  },
];

export const SAMPLE_ORDERS: readonly Order[] = [
  {
    id: 'HT-1042',
    customerName: 'Nadia (UMN Student)',
    restaurantId: 'sample-bowl-greens',
    restaurantName: 'Bowl & Greens Serpong',
    driverName: 'Budi Santoso',
    status: 'preparing',
    deliveryAddress: 'UMN Gedung B Lobby, Gading Serpong',
    notes: 'Less dressing on the side',
    paymentMethod: 'QRIS',
    items: [
      { name: 'UMN Protein Power Bowl', quantity: 1, unitPriceIdr: 38000 },
    ],
    subtotalIdr: 38000,
    deliveryFeeIdr: 5000,
    totalIdr: 43000,
    createdAt: 'Today, 11:45 WIB',
  },
  {
    id: 'HT-1043',
    customerName: 'Kevin (Alloggio Dorm)',
    restaurantId: 'sample-warteg-sehat',
    restaurantName: 'Warteg Sehat Gading',
    status: 'finding_driver',
    deliveryAddress: 'Cluster Alloggio Timur No. 21',
    paymentMethod: 'E-Wallet',
    items: [
      {
        name: 'Paket Nasi Merah Ayam Suwir & Tumis Buncis',
        quantity: 2,
        unitPriceIdr: 24000,
      },
    ],
    subtotalIdr: 48000,
    deliveryFeeIdr: 4000,
    totalIdr: 52000,
    createdAt: 'Today, 12:05 WIB',
  },
];

export const SAMPLE_DRIVER: DriverProfile = {
  id: 'driver-sample-1',
  name: 'Budi Santoso (Sample Driver)',
  vehicle: 'Honda Vario 125',
  plateNumber: 'B 4821 KGS',
  isOnline: true,
  completedDeliveries: 6,
  earningsTodayIdr: 54000,
};
