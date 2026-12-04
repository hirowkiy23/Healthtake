/** IDR currency formatting: 35000 -> "Rp 35.000" */
export function formatIdr(value: number | string | null | undefined): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return 'Rp 0';
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  // Intl emits a non-breaking space; normalize to a regular space.
  return formatter.format(n).replace(/\u00a0/g, ' ');
}

/** "Rp 35.000" compact for tight spaces. */
export function formatIdrCompact(value: number | string | null | undefined): string {
  return formatIdr(value);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}
