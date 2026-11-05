import type { Metric } from '@/types';

const NOT_REPORTED = 'Not Reported';

export function isReported(m: Metric | null | undefined): m is Metric {
  return !!m && m.value !== null && m.value !== undefined;
}

/** Compact large numbers: 1.42B, 27.3T, 9.83M. */
export function compact(value: number, digits = 2): string {
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${(value / 1e12).toFixed(digits)}T`;
  if (abs >= 1e9) return `${(value / 1e9).toFixed(digits)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(digits)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(0)}K`;
  return value.toLocaleString();
}

export function fullNumber(value: number): string {
  return Math.round(value).toLocaleString();
}

export function formatMetric(
  m: Metric | null | undefined,
  unit: 'usd' | 'usd-pc' | 'percent' | 'years' | 'people' | 'area' | 'number' = 'number',
): string {
  if (!isReported(m)) return NOT_REPORTED;
  const v = m.value as number;
  switch (unit) {
    case 'usd':
      return `$${compact(v)}`;
    case 'usd-pc':
      return `$${fullNumber(v)}`;
    case 'percent':
      return `${v.toFixed(1)}%`;
    case 'years':
      return `${v.toFixed(1)} yrs`;
    case 'people':
      return compact(v);
    case 'area':
      return `${fullNumber(v)} km²`;
    default:
      return compact(v);
  }
}

export function yearLabel(m: Metric | null | undefined): string | null {
  if (!isReported(m) || m.year === null) return null;
  return `${m.year}`;
}

export const NOT_REPORTED_LABEL = NOT_REPORTED;
