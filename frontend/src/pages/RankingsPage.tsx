import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '@/api/client';
import { PageTransition } from '@/components/layout/PageTransition';
import { FlagImage } from '@/components/ui/FlagImage';
import { Reveal } from '@/components/ui/Reveal';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { RANKING_METRICS, type MetricConfig } from '@/lib/constants';
import { formatMetric } from '@/lib/format';
import type { RankingMetric, RankingRow } from '@/types';

// Brand accent — mathematically same #4F46E5 used in globe CTA, charts, and active states
const INDIGO = '#4F46E5';

const MEDALS = ['🥇', '🥈', '🥉'];
const PODIUM_ORDER = [1, 0, 2]; // visual: 2nd, 1st, 3rd
const PODIUM_HEIGHT = ['h-36', 'h-28', 'h-24'];

function val(row: RankingRow, cfg: MetricConfig) {
  return formatMetric({ value: row.value, year: row.year }, cfg.unit);
}

export function RankingsPage() {
  const [params, setParams] = useSearchParams();
  const region = params.get('region') ?? 'All';
  const [metric, setMetric] = useState<RankingMetric>(
    (params.get('metric') as RankingMetric) ?? 'gdp',
  );

  const cfg = RANKING_METRICS.find((m) => m.key === metric)!;
  const { data, loading, error, retry } = useAsync(() => api.rankings(metric), [metric]);

  const regions = useMemo(() => {
    const set = new Set<string>();
    (data ?? []).forEach((r) => r.region && set.add(r.region));
    return ['All', ...Array.from(set).sort()];
  }, [data]);

  const rows = useMemo(() => {
    const filtered = region === 'All' ? data ?? [] : (data ?? []).filter((r) => r.region === region);
    return filtered.map((r, i) => ({ ...r, displayRank: i + 1 }));
  }, [data, region]);

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);

  const setMetricParam = (m: RankingMetric) => {
    setMetric(m);
    const next = new URLSearchParams(params);
    next.set('metric', m);
    setParams(next, { replace: true });
  };

  const setRegionParam = (r: string) => {
    const next = new URLSearchParams(params);
    if (r === 'All') next.delete('region');
    else next.set('region', r);
    setParams(next, { replace: true });
  };

  return (
    <PageTransition>
      <Reveal>
        <h1
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
          style={{ color: 'var(--text)' }}
        >
          Rankings
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          {cfg.desc}.
        </p>
      </Reveal>

      {/* ── Metric selector ── */}
      <div className="mt-7 flex flex-wrap gap-2">
        {RANKING_METRICS.map((m) => {
          const active = metric === m.key;
          return (
            <button
              key={m.key}
              onClick={() => setMetricParam(m.key)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${active ? 'shadow-glow' : ''}`}
              style={
                active
                  ? {
                      borderColor: `${INDIGO}55`,
                      background:  `${INDIGO}18`,
                      color:        INDIGO,
                    }
                  : {
                      borderColor: 'var(--line)',
                      background:  'var(--surface)',
                      color:       'var(--text-muted)',
                    }
              }
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* ── Region filter ── */}
      {!loading && !error && regions.length > 2 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {regions.map((r) => {
            const active = region === r;
            return (
              <button
                key={r}
                onClick={() => setRegionParam(r)}
                className="rounded-xl px-3 py-1.5 text-xs font-medium transition"
                style={
                  active
                    ? { background: `${INDIGO}14`, color: INDIGO, border: `1px solid ${INDIGO}30` }
                    : { color: 'var(--text-muted)', border: '1px solid transparent' }
                }
              >
                {r}
              </button>
            );
          })}
        </div>
      )}

      {error ? (
        <div className="mt-12">
          <ErrorState message={error} onRetry={retry} />
        </div>
      ) : loading ? (
        <div className="mt-10 space-y-8">
          <div className="grid grid-cols-3 items-end gap-6">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className={`${PODIUM_HEIGHT[i]} rounded-3xl`} />
            ))}
          </div>
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            icon="📊"
            title="No data for this view"
            description="Try a different metric or region."
          />
        </div>
      ) : (
        <>
          {/* ── Podium ── */}
          {top3.length === 3 && (
            <section className="mt-12">
              <div className="grid grid-cols-3 items-end gap-3 sm:gap-5">
                {PODIUM_ORDER.map((idx, pos) => {
                  const row = top3[idx];
                  if (!row) return <div key={pos} />;
                  const isFirst = idx === 0;
                  return (
                    <motion.div
                      key={row.code}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: pos * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col items-center"
                    >
                      <Link to={`/country/${row.code}`} className="group flex w-full flex-col items-center">
                        <span className="mb-2 text-3xl sm:text-4xl">{MEDALS[idx]}</span>
                        <div
                          className="mb-3 h-12 w-20 overflow-hidden rounded-xl border shadow-float sm:h-14 sm:w-24"
                          style={{ borderColor: 'var(--line)' }}
                        >
                          <FlagImage src={row.flag} alt={row.name} className="h-full w-full" />
                        </div>
                        <div
                          className={`flex w-full ${PODIUM_HEIGHT[idx]} flex-col items-center justify-center rounded-3xl border p-3 text-center transition ${isFirst ? 'shadow-glow' : ''}`}
                          style={{
                            background:  isFirst ? `${INDIGO}12`       : 'var(--surface-2)',
                            borderColor: isFirst ? `${INDIGO}40`       : 'var(--line)',
                          }}
                        >
                          <div
                            className="truncate text-sm font-semibold sm:text-base"
                            style={{ color: 'var(--text)' }}
                          >
                            {row.name}
                          </div>
                          <div className="mt-1 text-xs sm:text-sm" style={{ color: isFirst ? INDIGO : 'var(--text-muted)' }}>
                            {val(row, cfg)}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Leaderboard ── */}
          <section className="mt-10">
            <h2
              className="mb-4 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Full leaderboard
            </h2>
            <div className="space-y-2">
              {rest.map((row, i) => (
                <motion.div
                  key={row.code}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.015, 0.3) }}
                >
                  <Link
                    to={`/country/${row.code}`}
                    className="group flex items-center gap-6 rounded-2xl border px-4 py-4 transition"
                    style={{
                      background:   'var(--surface)',
                      borderColor:  'var(--line)',
                      boxShadow:    'var(--shadow-card)',
                    }}
                  >
                    {/* Rank number */}
                    <span
                      className="w-8 shrink-0 text-center text-sm font-semibold tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {(row as RankingRow & { displayRank: number }).displayRank}
                    </span>

                    {/* Flag */}
                    <div
                      className="h-8 w-12 shrink-0 overflow-hidden rounded-xl border"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <FlagImage src={row.flag} alt={row.name} className="h-full w-full" />
                    </div>

                    {/* Name + region */}
                    <div className="min-w-0 flex-1">
                      <div
                        className="truncate text-sm font-medium"
                        style={{ color: 'var(--text)' }}
                      >
                        {row.name}
                      </div>
                      <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                        {row.region}
                      </div>
                    </div>

                    {/* Value + year */}
                    <div className="text-right">
                      <div
                        className="text-sm font-semibold"
                        style={{ color: INDIGO }}
                      >
                        {val(row, cfg)}
                      </div>
                      {row.year && (
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {row.year}
                        </div>
                      )}
                    </div>

                    {/* Arrow */}
                    <span
                      className="transition group-hover:translate-x-0.5"
                      style={{ color: 'var(--text-muted)', opacity: 0.5 }}
                    >
                      →
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </>
      )}
    </PageTransition>
  );
}
