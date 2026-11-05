import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { tickFill, tooltipStyle } from '@/lib/chartTheme';

export interface MiniBarDatum {
  name: string;
  value: number;
  label: string;
  highlight?: boolean;
}

interface MiniBarProps {
  data: MiniBarDatum[];
}

/** Horizontal bar chart with gradient fills. Highlighted bars get the indigo→teal gradient. */
export function MiniBar({ data }: MiniBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <defs>
          <linearGradient id="minibar-hl" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0D9488" stopOpacity={0.75} />
          </linearGradient>
          <linearGradient id="minibar-dim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#0D9488" stopOpacity={0.15} />
          </linearGradient>
        </defs>

        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={92}
          tick={{ fill: tickFill(0.6), fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={false}
          contentStyle={tooltipStyle()}
          labelStyle={{ display: 'none' }}
          itemStyle={{ color: 'var(--text)', padding: 0 }}
          formatter={(_v, _n, item) => [(item.payload as MiniBarDatum).label]}
        />
        <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={18} isAnimationActive animationDuration={900}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.highlight ? 'url(#minibar-hl)' : 'url(#minibar-dim)'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
