import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/api/client';
import { CompareRadar, type RadarDatum } from '@/components/charts/CompareRadar';
import { GlassChart } from '@/components/charts/GlassChart';
import { PageTransition } from '@/components/layout/PageTransition';
import { FlagImage } from '@/components/ui/FlagImage';
import { Reveal } from '@/components/ui/Reveal';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { COMPARE_METRICS } from '@/lib/constants';
import { formatMetric } from '@/lib/format';
import type { CompareResponse, CountryLite, Dashboard, Metric } from '@/types';

function getMetric(d: Dashboard, key: string): Metric {
  switch (key) {
    case 'population':
      return d.society.population;
    case 'area':
      return d.society.area;
    case 'gdp':
      return d.economy.gdp;
    case 'gdpPerCapita':
      return d.economy.gdpPerCapita;
    case 'lifeExpectancy':
      return d.society.lifeExpectancy;
    case 'internetUsage':
      return d.technology.internetUsage;
    case 'literacyRate':
      return d.society.literacyRate;
    default:
      return { value: null, year: null };
  }
}

function Picker({
  label,
  value,
  onChange,
  countries,
  exclude,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  countries: CountryLite[];
  exclude?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs uppercase tracking-wide text-white/40">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-2xl border border-line bg-surface-2 px-4 py-3.5 text-sm font-medium text-white outline-none transition focus:border-primary/50"
      >
        <option value="">Select a country…</option>
        {countries
          .filter((c) => c.code !== exclude)
          .map((c) => (
            <option key={c.code} value={c.code} style={{ background: 'var(--bg)', color: 'var(--text)' }}>
              {c.name}
            </option>
          ))}
      </select>
    </label>
  );
}

function SideCard({ d, color }: { d: Dashboard; color: string }) {
  return (
    <div className="floating overflow-hidden p-6">
      <div className="flex items-center gap-4">
        <div className="h-14 w-20 overflow-hidden rounded-xl border border-line">
          <FlagImage src={d.country.flag} alt={d.country.flagAlt} className="h-full w-full" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-xl font-semibold">{d.country.name}</div>
          <div className="text-sm text-white/40">{d.country.region}</div>
        </div>
        <span
          className="ml-auto h-3 w-3 rounded-full"
          style={{ background: color }}
          aria-hidden
        />
      </div>
    </div>
  );
}

export function ComparePage() {
  const [params, setParams] = useSearchParams();
  const [countries, setCountries] = useState<CountryLite[]>([]);
  const [a, setA] = useState(params.get('a') ?? '');
  const [b, setB] = useState(params.get('b') ?? '');
  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.countries().then(setCountries).catch(() => undefined);
  }, []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (a) next.set('a', a);
    if (b) next.set('b', b);
    setParams(next, { replace: true });

    if (!a || !b) {
      setData(null);
      setError(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    api
      .compare(a, b)
      .then((res) => active && setData(res))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b]);

  const radarData: RadarDatum[] = useMemo(() => {
    if (!data) return [];
    return COMPARE_METRICS.map((m) => {
      const ma = getMetric(data.a, m.key);
      const mb = getMetric(data.b, m.key);
      const va = ma.value ?? 0;
      const vb = mb.value ?? 0;
      const max = Math.max(va, vb) || 1;
      return {
        metric: m.label.replace(' per Capita', '/cap').replace('Expectancy', 'Exp.'),
        a: Math.round((va / max) * 100),
        b: Math.round((vb / max) * 100),
        aRaw: formatMetric(ma, m.unit),
        bRaw: formatMetric(mb, m.unit),
      };
    });
  }, [data]);

  return (
    <PageTransition>
      <Reveal>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Compare Countries</h1>
        <p className="mt-2 text-white/40">Two nations, side by side.</p>
      </Reveal>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Picker label="Country A" value={a} onChange={setA} countries={countries} exclude={b} />
        <Picker label="Country B" value={b} onChange={setB} countries={countries} exclude={a} />
      </div>

      {!a || !b ? (
        <div className="mt-12">
          <EmptyState
            icon="⚖️"
            title="Pick two countries"
            description="Select a country in each field above to see a side-by-side comparison."
          />
        </div>
      ) : error ? (
        <div className="mt-12">
          <ErrorState message={error} />
        </div>
      ) : loading || !data ? (
        <div className="mt-10 space-y-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="skeleton h-24 rounded-3xl" />
            <div className="skeleton h-24 rounded-3xl" />
          </div>
          <div className="skeleton h-80 rounded-3xl" />
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <Reveal><SideCard d={data.a} color="#3B82F6" /></Reveal>
            <Reveal delay={0.05}><SideCard d={data.b} color="#06B6D4" /></Reveal>
          </div>

          {/* Metric comparison with winner indicators */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              {COMPARE_METRICS.map((m, i) => {
                const ma = getMetric(data.a, m.key);
                const mb = getMetric(data.b, m.key);
                const both = ma.value !== null && mb.value !== null;
                const aWins = both && (ma.value as number) > (mb.value as number);
                const bWins = both && (mb.value as number) > (ma.value as number);
                return (
                  <Reveal key={m.key} delay={Math.min(i * 0.04, 0.25)}>
                    <div className="floating p-4">
                      <div className="mb-2 text-center text-xs uppercase tracking-wide text-white/40">
                        {m.label}
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div
                          className={`rounded-xl px-3 py-2 text-right text-sm font-semibold transition ${
                            aWins ? 'bg-primary/15 text-primary' : 'text-white/70'
                          }`}
                        >
                          {formatMetric(ma, m.unit)}
                          {aWins && <span className="ml-1.5">★</span>}
                        </div>
                        <span className="text-xs text-white/20">vs</span>
                        <div
                          className={`rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                            bWins ? 'bg-accent/15 text-accent' : 'text-white/70'
                          }`}
                        >
                          {bWins && <span className="mr-1.5">★</span>}
                          {formatMetric(mb, m.unit)}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.1}>
              <GlassChart
                title="At a glance"
                subtitle="Relative comparison across all metrics (normalized)"
                height={420}
              >
                <CompareRadar data={radarData} nameA={data.a.country.name} nameB={data.b.country.name} />
              </GlassChart>
            </Reveal>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-white/50"
          >
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-primary" /> {data.a.country.name}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-accent" /> {data.b.country.name}
            </span>
          </motion.div>
        </>
      )}
    </PageTransition>
  );
}
