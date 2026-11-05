import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { tooltipStyle, tickFill } from '@/lib/chartTheme';

interface GrowthBarProps {
  /** Array of { name, value } — value is a % growth rate (can be negative) */
  data: { name: string; value: number }[];
  /** Optional global average to show as a reference line */
  globalAvg?: number;
}

/**
 * Dual-colour centred bar chart for growth rates.
 * - Positive values: Indigo gradient
 * - Negative values: Amber gradient
 * - Optional dashed grey reference line for global average
 */
export function GrowthBar({ data, globalAvg }: GrowthBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: -8, right: 16, top: 8, bottom: 0 }}>
        <defs>
          {/* Positive (indigo → teal) gradient */}
          <linearGradient id="bar-pos" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0D9488" stopOpacity={0.6} />
          </linearGradient>
          {/* Negative (amber → orange) gradient */}
          <linearGradient id="bar-neg" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%"   stopColor="#F59E0B" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#EF4444" stopOpacity={0.6} />
          </linearGradient>
        </defs>

        <XAxis
          dataKey="name"
          tick={{ fill: tickFill(0.5), fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: tickFill(0.45), fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`}
          width={44}
        />

        {/* Zero baseline */}
        <ReferenceLine y={0} stroke="rgba(var(--tint), 0.15)" strokeWidth={1} />

        {/* Global average reference line */}
        {globalAvg !== undefined && (
          <ReferenceLine
            y={globalAvg}
            stroke="rgba(var(--tint), 0.35)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            label={{
              value: `World avg ${globalAvg > 0 ? '+' : ''}${globalAvg.toFixed(1)}%`,
              position: 'insideTopRight',
              fontSize: 10,
              fill: tickFill(0.5),
            }}
          />
        )}

        <Tooltip
          cursor={false}
          contentStyle={tooltipStyle()}
          labelStyle={{ display: 'none' }}
          itemStyle={{ color: 'var(--text)', padding: 0 }}
          formatter={(v: number) => [`${v > 0 ? '+' : ''}${v.toFixed(2)}%`]}
        />
        <Bar
          dataKey="value"
          radius={[5, 5, 0, 0]}
          barSize={32}
          isAnimationActive
          animationDuration={900}
          animationEasing="ease-out"
        >
          {data.map((d, i) => (
            <Cell
              key={i}
              fill={d.value >= 0 ? 'url(#bar-pos)' : 'url(#bar-neg)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
