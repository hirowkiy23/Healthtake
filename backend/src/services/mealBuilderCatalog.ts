/**
 * Authoritative server-side ingredient catalog for Build Your Own Meal.
 * Prices are always looked up here — client-submitted prices are never trusted.
 */
export interface MealBuilderIngredient {
  id: string;
  name: string;
  price: number;
}

export const MEAL_BUILDER_CATALOG: Readonly<Record<string, MealBuilderIngredient>> = {
  // Base
  'base-nasi-merah': { id: 'base-nasi-merah', name: 'Nasi Merah Pulen', price: 6000 },
  'base-nasi-cokelat': { id: 'base-nasi-cokelat', name: 'Nasi Cokelat Organik', price: 6500 },
  'base-quinoa-mix': { id: 'base-quinoa-mix', name: 'Half Nasi Merah + Quinoa', price: 9500 },
  'base-shirataki': { id: 'base-shirataki', name: 'Nasi Shirataki Rendah Kalori', price: 11000 },
  'base-kentang': { id: 'base-kentang', name: 'Kentang Panggang Rempah', price: 7500 },
  // Protein
  'prot-ayam-suwir': { id: 'prot-ayam-suwir', name: 'Ayam Suwir Kemangi', price: 11000 },
  'prot-ayam-bakar': { id: 'prot-ayam-bakar', name: 'Dada Ayam Bakar Madu Limau', price: 14000 },
  'prot-kembung': { id: 'prot-kembung', name: 'Ikan Kembung Panggang Kunyit', price: 13500 },
  'prot-dori-kukus': { id: 'prot-dori-kukus', name: 'Ikan Dori Kukus Jahe', price: 14500 },
  'prot-telur-balado': { id: 'prot-telur-balado', name: 'Telur Rebus Balado Minim Minyak (2 pcs)', price: 8000 },
  'prot-pepes-tahu': { id: 'prot-pepes-tahu', name: 'Pepes Tahu Jamur Kemangi', price: 8500 },
  // Vegetables
  'veg-buncis': { id: 'veg-buncis', name: 'Tumis Buncis Bawang Putih', price: 5000 },
  'veg-kangkung': { id: 'veg-kangkung', name: 'Oseng Kangkung Segar', price: 4500 },
  'veg-capcay': { id: 'veg-capcay', name: 'Capcay Rebus Kuah Bening', price: 6500 },
  'veg-urap': { id: 'veg-urap', name: 'Urap Sayur Kelapa Sangrai', price: 5500 },
  'veg-brokoli': { id: 'veg-brokoli', name: 'Brokoli & Wortel Kukus', price: 6000 },
  // Sides
  'side-tempe-panggang': { id: 'side-tempe-panggang', name: 'Tempe Panggang Ketumbar', price: 4000 },
  'side-tahu-kukus': { id: 'side-tahu-kukus', name: 'Tahu Kukus Saus Wijen', price: 4500 },
  'side-sayur-asem': { id: 'side-sayur-asem', name: 'Kuah Sayur Asem Segar', price: 5000 },
  'side-sop-bening': { id: 'side-sop-bening', name: 'Sop Bening Wortel & Buncis', price: 5000 },
  // Dressing / Sambal
  'sambal-tomat': { id: 'sambal-tomat', name: 'Sambal Tomat Segar', price: 2000 },
  'sambal-matah': { id: 'sambal-matah', name: 'Sambal Matah Jeruk Nipis', price: 2500 },
  'sambal-kacang': { id: 'sambal-kacang', name: 'Saus Kacang Sangrai Ringan', price: 3000 },
};

export function priceCustomBowl(optionIds: string[]): { itemName: string; unitPrice: number } {
  const uniqueIds = Array.from(new Set(optionIds));
  if (uniqueIds.length === 0) {
    throw new Error('Custom bowl requires at least one ingredient');
  }

  let unitPrice = 0;
  const names: string[] = [];
  for (const id of uniqueIds) {
    const ingredient = MEAL_BUILDER_CATALOG[id];
    if (!ingredient) {
      throw new Error(`Unknown custom bowl ingredient: ${id}`);
    }
    unitPrice += ingredient.price;
    names.push(ingredient.name);
  }

  return {
    itemName: `Custom Healthy Bowl (${names.join(', ')})`,
    unitPrice,
  };
}
