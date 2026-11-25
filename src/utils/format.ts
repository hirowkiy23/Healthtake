import type { FulfillmentMode } from '@/types/domain';

export function formatIdr(amount: number): string {
  return `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`;
}

export function computeDeliveryFee(distanceKm: number, mode: FulfillmentMode): number {
  if (mode === 'pickup') return 0;
  if (distanceKm <= 0.8) return 4000;
  if (distanceKm <= 1.4) return 5000;
  return 7000;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Good morning';
  if (hour < 15) return 'Good afternoon';
  if (hour < 19) return 'Good evening';
  return 'Good night';
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
