import { describe, it, expect } from 'vitest';
import { formatIdr, formatDateTime } from './format';

describe('formatIdr', () => {
  it('formats zero', () => {
    expect(formatIdr(0)).toBe('Rp 0');
  });
  it('formats thousands with separators', () => {
    expect(formatIdr(35000)).toBe('Rp 35.000');
  });
  it('formats large values', () => {
    expect(formatIdr(1234567)).toBe('Rp 1.234.567');
  });
  it('handles numeric strings', () => {
    expect(formatIdr('78000')).toBe('Rp 78.000');
  });
  it('handles null/undefined gracefully', () => {
    expect(formatIdr(null)).toBe('Rp 0');
    expect(formatIdr(undefined)).toBe('Rp 0');
  });
  it('handles invalid values gracefully', () => {
    expect(formatIdr('abc')).toBe('Rp 0');
  });
});

describe('formatDateTime', () => {
  it('returns em dash for empty input', () => {
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime(undefined)).toBe('—');
  });
  it('returns em dash for invalid date', () => {
    expect(formatDateTime('not-a-date')).toBe('—');
  });
  it('formats a valid ISO date', () => {
    const out = formatDateTime('2026-11-27T13:07:20.434454+00:00');
    expect(out).not.toBe('—');
    expect(out.length).toBeGreaterThan(5);
  });
});
