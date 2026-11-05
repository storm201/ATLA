import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { gridStroke, tickFill, tooltipStyle } from '@/lib/chartTheme';

export interface RadarDatum {
  metric: string;
  a: number;
  b: number;
  aRaw: string;
  bRaw: string;
}

interface CompareRadarProps {
  data: RadarDatum[];
  nameA: string;
  nameB: string;
}

export function CompareRadar({ data, nameA, nameB }: CompareRadarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={gridStroke()} />
        <PolarAngleAxis
          dataKey="metric"
          tick={{ fill: tickFill(0.55), fontSize: 12 }}
        />
        <Radar
          name={nameA}
          dataKey="a"
          stroke="#3B82F6"
          fill="#3B82F6"
          fillOpacity={0.28}
          strokeWidth={2}
        />
        <Radar
          name={nameB}
          dataKey="b"
          stroke="#06B6D4"
          fill="#06B6D4"
          fillOpacity={0.2}
          strokeWidth={2}
        />
        <Tooltip
          cursor={false}
          contentStyle={tooltipStyle()}
          labelStyle={{ display: 'none' }}
          itemStyle={{ color: 'var(--text)', padding: 0 }}
          formatter={(_v, _n, item) => {
            const p = item.payload as RadarDatum;
            const isA = item.dataKey === 'a';
            return [isA ? `${nameA}: ${p.aRaw}` : `${nameB}: ${p.bRaw}`];
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
