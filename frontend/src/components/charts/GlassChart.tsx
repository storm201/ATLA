import type { ReactNode } from 'react';

interface GlassChartProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  height?: number;
}

/** Chart container — adapts to both Executive Light and dark themes. */
export function GlassChart({ title, subtitle, children, height = 280 }: GlassChartProps) {
  return (
    <div
      className="floating overflow-hidden p-6"
      style={{ background: 'var(--surface)' }}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text)' }}>
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{ height }}>{children}</div>
    </div>
  );
}
