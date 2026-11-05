import type { Metric } from '@/types';
import { CountUpNumber } from './ui/CountUpNumber';

type Unit = 'usd' | 'usd-pc' | 'percent' | 'years' | 'people' | 'area' | 'number';

interface StatTileProps {
  label: string;
  metric: Metric;
  unit: Unit;
  icon?: string;
  accent?: boolean;
}

const decimalsFor: Record<Unit, number> = {
  usd:      2,
  'usd-pc': 0,
  percent:  1,
  years:    1,
  people:   2,
  area:     0,
  number:   0,
};

function presentation(unit: Unit): {
  prefix?: string;
  suffix?: string;
  display: 'compact' | 'full' | 'fixed';
} {
  switch (unit) {
    case 'usd':      return { prefix: '$', display: 'compact' };
    case 'usd-pc':   return { prefix: '$', display: 'full' };
    case 'percent':  return { suffix: '%', display: 'fixed' };
    case 'years':    return { suffix: ' yrs', display: 'fixed' };
    case 'people':   return { display: 'compact' };
    case 'area':     return { suffix: ' km²', display: 'full' };
    default:         return { display: 'compact' };
  }
}

// Phase 2 — contextual null labels per metric
const NULL_LABELS: Record<Unit, string> = {
  usd:       'GDP not tracked by World Bank',
  'usd-pc':  'GDP per capita not tracked',
  percent:   'Data not collected',
  years:     'Not measured',
  people:    'Estimate unavailable',
  area:      'No official figure',
  number:    'Not available',
};

export function StatTile({ label, metric, unit, icon, accent }: StatTileProps) {
  const reported = metric.value !== null && metric.value !== undefined;
  const { prefix, suffix, display } = presentation(unit);

  return (
    <div
      className={`floating relative overflow-hidden p-6 ${
        accent ? 'tile-accent-pulse' : ''
      } ${reported ? 'tile-data-glow' : ''}`}
      style={{ background: 'var(--surface)' }}
    >
      {/* Label row */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          {label}
        </span>
        {icon && <span className="text-base opacity-50">{icon}</span>}
      </div>

      {/* Value */}
      <div
        className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
        style={{ color: 'var(--text)' }}
      >
        <CountUpNumber
          value={reported ? (metric.value as number) : null}
          prefix={prefix}
          suffix={suffix}
          display={display}
          decimals={decimalsFor[unit]}
        />
      </div>

      {/* Sub-label */}
      <div className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
        {reported && metric.year
          ? `As of ${metric.year}`
          : reported
            ? 'Latest available'
            : NULL_LABELS[unit]}
      </div>
    </div>
  );
}
