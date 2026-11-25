import type { BuilderSlot, MealBuilderOption, MealPreset } from '@/types/domain';

export const MEAL_BUILDER_RESTAURANT_ID = 'sample-warteg-rakit';

export interface BuilderSlotConfig {
  id: BuilderSlot;
  step: number;
  title: string;
  ruleLabel: string;
  min: number;
  max: number;
}

export const BUILDER_SLOTS: readonly BuilderSlotConfig[] = [
  {
    id: 'base',
    step: 1,
    title: 'Choose Your Base',
    ruleLabel: 'Required · Pick 1',
    min: 1,
    max: 1,
  },
  {
    id: 'protein',
    step: 2,
    title: 'Pick Lean Protein',
    ruleLabel: 'Required · Pick 1–2',
    min: 1,
    max: 2,
  },
  {
    id: 'veggie',
    step: 3,
    title: 'Add Fresh Vegetables',
    ruleLabel: 'Pick 1–3',
    min: 1,
    max: 3,
  },
  {
    id: 'side',
    step: 4,
    title: 'Healthy Sides & Clear Soups',
    ruleLabel: 'Optional · Up to 2',
    min: 0,
    max: 2,
  },
  {
    id: 'sambal',
    step: 5,
    title: 'Natural Sambal & Dressing',
    ruleLabel: 'Optional · Up to 1',
    min: 0,
    max: 1,
  },
];

export const MEAL_BUILDER_OPTIONS: readonly MealBuilderOption[] = [
  // 1. Base
  {
    id: 'base-nasi-merah',
    slot: 'base',
    name: 'Nasi Merah Pulen',
    subtitle: 'High-fiber Indonesian steamed red rice',
    priceIdr: 6000,
    imageUrl: '/images/builder/base-nasi-merah.png',
    nutrition: { calories: 165, proteinGrams: 4, carbsGrams: 35, fatGrams: 1 },
    badge: 'Student Favorite',
  },
  {
    id: 'base-nasi-cokelat',
    slot: 'base',
    name: 'Nasi Cokelat Organik',
    subtitle: 'Slow-digesting whole-grain brown rice',
    priceIdr: 6500,
    imageUrl: '/images/builder/base-nasi-cokelat.png',
    nutrition: { calories: 170, proteinGrams: 4, carbsGrams: 36, fatGrams: 1.5 },
  },
  {
    id: 'base-quinoa-mix',
    slot: 'base',
    name: 'Half Nasi Merah + Quinoa',
    subtitle: 'Extra plant amino acids & lower glycemic load',
    priceIdr: 9500,
    imageUrl: '/images/builder/base-quinoa-mix.png',
    nutrition: { calories: 155, proteinGrams: 6, carbsGrams: 29, fatGrams: 2 },
    badge: 'Higher Protein',
  },
  {
    id: 'base-shirataki',
    slot: 'base',
    name: 'Nasi Shirataki Rendah Kalori',
    subtitle: 'Konjac fiber rice for ultra-light cutting meals',
    priceIdr: 11000,
    imageUrl: '/images/builder/base-shirataki.png',
    nutrition: { calories: 35, proteinGrams: 0, carbsGrams: 8, fatGrams: 0 },
    badge: '35 kcal',
  },
  {
    id: 'base-kentang',
    slot: 'base',
    name: 'Kentang Panggang Rempah',
    subtitle: 'Herb-roasted baby potatoes with zero deep frying',
    priceIdr: 7500,
    imageUrl: '/images/builder/base-kentang.png',
    nutrition: { calories: 145, proteinGrams: 3.5, carbsGrams: 31, fatGrams: 1 },
  },

  // 2. Protein
  {
    id: 'prot-ayam-suwir',
    slot: 'protein',
    name: 'Ayam Suwir Kemangi',
    subtitle: 'Shredded skinless chicken breast with lemon basil',
    priceIdr: 11000,
    imageUrl: '/images/builder/prot-ayam-suwir.png',
    nutrition: { calories: 145, proteinGrams: 26, carbsGrams: 2, fatGrams: 3 },
    badge: '26g Protein',
  },
  {
    id: 'prot-ayam-bakar',
    slot: 'protein',
    name: 'Dada Ayam Bakar Madu Limau',
    subtitle: 'Charcoal-grilled chicken breast, honey & calamansi',
    priceIdr: 14000,
    imageUrl: '/images/builder/prot-ayam-bakar.png',
    nutrition: { calories: 165, proteinGrams: 29, carbsGrams: 4, fatGrams: 3.5 },
    badge: 'Best Seller',
  },
  {
    id: 'prot-kembung',
    slot: 'protein',
    name: 'Ikan Kembung Panggang Kunyit',
    subtitle: 'Turmeric-baked mackerel rich in Omega-3',
    priceIdr: 13500,
    imageUrl: '/images/builder/prot-kembung.png',
    nutrition: { calories: 175, proteinGrams: 22, carbsGrams: 1, fatGrams: 9 },
    badge: 'Omega-3',
  },
  {
    id: 'prot-dori-kukus',
    slot: 'protein',
    name: 'Ikan Dori Kukus Jahe',
    subtitle: 'Steamed white dory fillet with ginger & scallions',
    priceIdr: 14500,
    imageUrl: '/images/builder/prot-dori-kukus.png',
    nutrition: { calories: 140, proteinGrams: 23, carbsGrams: 1, fatGrams: 4.5 },
  },
  {
    id: 'prot-telur-balado',
    slot: 'protein',
    name: 'Telur Rebus Balado Minim Minyak (2 pcs)',
    subtitle: '2 boiled eggs lightly coated in fresh tomato chili',
    priceIdr: 8000,
    imageUrl: '/images/builder/prot-telur-balado.png',
    nutrition: { calories: 155, proteinGrams: 13, carbsGrams: 3, fatGrams: 10 },
    badge: 'Budget Pick',
  },
  {
    id: 'prot-pepes-tahu',
    slot: 'protein',
    name: 'Pepes Tahu Jamur Kemangi',
    subtitle: 'Banana-leaf steamed organic tofu & oyster mushroom',
    priceIdr: 8500,
    imageUrl: '/images/builder/prot-pepes-tahu.png',
    nutrition: { calories: 120, proteinGrams: 12, carbsGrams: 7, fatGrams: 5 },
    badge: 'Plant-Based',
  },

  // 3. Veggies
  {
    id: 'veg-buncis',
    slot: 'veggie',
    name: 'Tumis Buncis Bawang Putih',
    subtitle: 'Crisp French green beans sautéed with garlic',
    priceIdr: 5000,
    imageUrl: '/images/builder/veg-buncis.png',
    nutrition: { calories: 55, proteinGrams: 2.5, carbsGrams: 8, fatGrams: 1.5 },
  },
  {
    id: 'veg-kangkung',
    slot: 'veggie',
    name: 'Oseng Kangkung Segar',
    subtitle: 'Quick-seared water spinach in light olive oil',
    priceIdr: 4500,
    imageUrl: '/images/builder/veg-kangkung.png',
    nutrition: { calories: 50, proteinGrams: 3, carbsGrams: 6, fatGrams: 1.5 },
  },
  {
    id: 'veg-capcay',
    slot: 'veggie',
    name: 'Capcay Rebus Kuah Bening',
    subtitle: 'Carrots, cauliflower, bok choy & mushroom broth',
    priceIdr: 6500,
    imageUrl: '/images/builder/veg-capcay.png',
    nutrition: { calories: 70, proteinGrams: 4, carbsGrams: 11, fatGrams: 1 },
    badge: 'High Fiber',
  },
  {
    id: 'veg-urap',
    slot: 'veggie',
    name: 'Urap Sayur Kelapa Sangrai',
    subtitle: 'Steamed greens tossed in aromatic toasted coconut',
    priceIdr: 5500,
    imageUrl: '/images/builder/veg-urap.png',
    nutrition: { calories: 85, proteinGrams: 3.5, carbsGrams: 9, fatGrams: 4 },
  },
  {
    id: 'veg-brokoli',
    slot: 'veggie',
    name: 'Brokoli & Wortel Kukus',
    subtitle: 'Pure steamed broccoli florets and sweet carrots',
    priceIdr: 6000,
    imageUrl: '/images/builder/veg-brokoli.png',
    nutrition: { calories: 45, proteinGrams: 3.5, carbsGrams: 8, fatGrams: 0.5 },
  },

  // 4. Sides & Soups
  {
    id: 'side-tempe-panggang',
    slot: 'side',
    name: 'Tempe Panggang Ketumbar',
    subtitle: 'Oven-baked coriander tempeh (2 slices, zero frying)',
    priceIdr: 4000,
    imageUrl: '/images/builder/side-tempe-panggang.png',
    nutrition: { calories: 110, proteinGrams: 10, carbsGrams: 7, fatGrams: 4.5 },
    badge: '+10g Protein',
  },
  {
    id: 'side-tahu-kukus',
    slot: 'side',
    name: 'Tahu Kukus Saus Wijen',
    subtitle: 'Silky steamed tofu drizzled with toasted sesame',
    priceIdr: 4500,
    imageUrl: '/images/builder/side-tahu-kukus.png',
    nutrition: { calories: 90, proteinGrams: 8, carbsGrams: 4, fatGrams: 4.5 },
  },
  {
    id: 'side-sayur-asem',
    slot: 'side',
    name: 'Kuah Sayur Asem Segar',
    subtitle: 'Warm tamarind soup with corn, chayote & melinjo',
    priceIdr: 5000,
    imageUrl: '/images/builder/side-sayur-asem.png',
    nutrition: { calories: 55, proteinGrams: 2, carbsGrams: 11, fatGrams: 0.5 },
  },
  {
    id: 'side-sop-bening',
    slot: 'side',
    name: 'Sop Bening Wortel & Buncis',
    subtitle: 'Clear zero-MSG vegetable soup for light digestion',
    priceIdr: 5000,
    imageUrl: '/images/builder/side-sop-bening.png',
    nutrition: { calories: 45, proteinGrams: 2, carbsGrams: 9, fatGrams: 0.5 },
  },

  // 5. Natural Sambal
  {
    id: 'sambal-tomat',
    slot: 'sambal',
    name: 'Sambal Tomat Segar',
    subtitle: 'Fresh crushed tomato, chili & lime juice',
    priceIdr: 2000,
    imageUrl: '/images/builder/sambal-tomat.png',
    nutrition: { calories: 20, proteinGrams: 0.5, carbsGrams: 4, fatGrams: 0.5 },
  },
  {
    id: 'sambal-matah',
    slot: 'sambal',
    name: 'Sambal Matah Jeruk Nipis',
    subtitle: 'Balinese raw shallot, lemongrass & lime relish',
    priceIdr: 2500,
    imageUrl: '/images/builder/sambal-matah.png',
    nutrition: { calories: 35, proteinGrams: 0.5, carbsGrams: 4, fatGrams: 2 },
  },
  {
    id: 'sambal-kacang',
    slot: 'sambal',
    name: 'Saus Kacang Sangrai Ringan',
    subtitle: 'Roasted peanut dressing with zero refined sugar',
    priceIdr: 3000,
    imageUrl: '/images/builder/sambal-kacang.png',
    nutrition: { calories: 60, proteinGrams: 2.5, carbsGrams: 4, fatGrams: 4 },
  },
];

export const MEAL_BUILDER_PRESETS: readonly MealPreset[] = [
  {
    id: 'preset-high-protein',
    name: 'High Protein Study',
    tagline: '~45g protein · steady campus energy',
    optionIds: [
      'base-nasi-merah',
      'prot-ayam-bakar',
      'veg-buncis',
      'side-tempe-panggang',
      'sambal-tomat',
    ],
  },
  {
    id: 'preset-low-cal',
    name: 'Low-Calorie Lean',
    tagline: '~320 kcal · light & filling',
    optionIds: [
      'base-shirataki',
      'prot-dori-kukus',
      'veg-brokoli',
      'side-sop-bening',
      'sambal-matah',
    ],
  },
  {
    id: 'preset-plant',
    name: 'Plant-Based Student',
    tagline: '100% plant protein & whole grains',
    optionIds: [
      'base-quinoa-mix',
      'prot-pepes-tahu',
      'veg-urap',
      'side-tempe-panggang',
      'sambal-kacang',
    ],
  },
  {
    id: 'preset-budget',
    name: 'Budget Balanced (≤ Rp 22k)',
    tagline: 'Affordable nutritious warteg plate',
    optionIds: [
      'base-nasi-merah',
      'prot-telur-balado',
      'veg-kangkung',
      'side-tempe-panggang',
    ],
  },
];
