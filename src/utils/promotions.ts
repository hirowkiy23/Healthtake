import type { SeasonalPromo } from '@/types/domain';

export function isPromoAvailable(promo: SeasonalPromo, now = new Date()): boolean {
  if (!promo.isActive) return false;
  const start = new Date(`${promo.startsAt}T00:00:00`).getTime();
  const end = new Date(`${promo.endsAt}T23:59:59.999`).getTime();
  return Number.isFinite(start) && Number.isFinite(end) && now.getTime() >= start && now.getTime() <= end;
}

export function promoBenefit(promo: SeasonalPromo): string {
  if (promo.kind === 'percent') return `${promo.discountPercent}% off`;
  if (promo.kind === 'fixed') return `Rp ${promo.discountIdr?.toLocaleString('id-ID')} off`;
  return 'Free delivery';
}

export function promoMinimum(promo: SeasonalPromo): string {
  return promo.minSubtotalIdr ? `Min. spend Rp ${promo.minSubtotalIdr.toLocaleString('id-ID')}` : 'No minimum spend';
}
