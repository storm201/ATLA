import {
  Cell,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from 'recharts';

interface GaugeArcProps {
  /** 0–100 percent of the arc to fill */
  pct: number;
  /** Formatted string to display in the centre */
  label: string;
  /** Sub-label below the main number */
  sub?: string;
  /** Accent colour — defaults to indigo */
  color?: string;
}

/**
 * Semi-circle speedometer gauge (180° arc).
 * - Track: subtle grey ring
 * - Fill: indigo→teal gradient (via SVG linearGradient)
 * - Centre label with large number + sub text
 */
export function GaugeArc({ pct, label, sub, color = '#4F46E5' }: GaugeArcProps) {
  const clamped = Math.min(Math.max(pct, 0), 100);
  // RadialBarChart data: fill arc first, then track remnant
  const data = [
    { value: clamped,       fill: `url(#gauge-grad-${color.replace('#', '')})` },
    { value: 100 - clamped, fill: 'var(--surface-2)' },
  ];

  const gradId = `gauge-grad-${color.replace('#', '')}`;

  return (
    <div className="relative flex h-full items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="60%"
          outerRadius="88%"
          data={data}
          startAngle={180}
          endAngle={0}
          barSize={14}
        >
          {/* SVG gradient definition injected into the Recharts SVG */}
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          <RadialBar
            dataKey="value"
            background={false}
            isAnimationActive
            animationDuration={1100}
            animationEasing="ease-out"
            cornerRadius={7}
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </RadialBar>
        </RadialBarChart>
      </ResponsiveContainer>

      {/* Centre label — positioned in the bottom-centre of the half-arc */}
      <div className="pointer-events-none absolute bottom-4 flex flex-col items-center">
        <span
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--text)' }}
        >
          {label}
        </span>
        {sub && (
          <span className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            {sub}
          </span>
        )}
        {/* Min/Max indicators */}
        <div className="mt-1 flex items-center gap-16 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>0</span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}
