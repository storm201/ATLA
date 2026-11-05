import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/api/client';
import { GlassChart } from '@/components/charts/GlassChart';
import { MiniBar } from '@/components/charts/MiniBar';
import { GaugeArc } from '@/components/charts/GaugeArc';
import { GrowthBar } from '@/components/charts/GrowthBar';
import { StatTile } from '@/components/StatTile';
import { PageTransition } from '@/components/layout/PageTransition';
import { FavoriteButton } from '@/components/ui/FavoriteButton';
import { FlagImage } from '@/components/ui/FlagImage';
import { Reveal } from '@/components/ui/Reveal';
import { TileSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { useAsync } from '@/hooks/useAsync';
import { compact, formatMetric } from '@/lib/format';
import type { Dashboard } from '@/types';
import { CountrySilhouette } from '@/components/globe/CountrySilhouette';

// World Bank approximate global averages (used for context lines)
const WORLD_GDP_GROWTH_AVG = 2.8;

// ── Stagger animation config ─────────────────────────────────────────────────
const tileContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const tileItem = {
  hidden: { opacity: 0, y: 22 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// ── Section header with gradient left-bar ────────────────────────────────────
function SectionHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-6 flex items-baseline gap-3 reveal-accent-bar">
      <h2 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--text)' }}>
        {title}
      </h2>
      {hint && (
        <span className="text-xs font-medium uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </span>
      )}
    </div>
  );
}

// ── Hero section ─────────────────────────────────────────────────────────────
function Hero({ d }: { d: Dashboard }) {
  const c = d.country;
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl border p-6 sm:p-8"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--line)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Subtle corner glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Flag — scale-in entrance */}
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="h-24 w-36 shrink-0 overflow-hidden rounded-2xl border shadow-soft"
          style={{ borderColor: 'var(--line)' }}
        >
          <FlagImage src={c.flag} alt={c.flagAlt} className="h-full w-full" />
        </motion.div>

        <div className="min-w-0 flex-1">
          {/* Country name in serif display font */}
          <div className="flex flex-wrap items-start gap-3">
            <h1
              className="font-serif text-4xl font-normal leading-tight tracking-tight sm:text-5xl"
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                color: 'var(--text)',
              }}
            >
              {c.name}
            </h1>
            <FavoriteButton code={c.code} />
          </div>

          {/* Official name if different */}
          {c.officialName !== c.name && (
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {c.officialName}
            </p>
          )}

          {/* Pills row: capital · region · subregion · UN */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {c.capital && (
              <span className="pill">
                <span style={{ color: 'var(--text-muted)' }}>🏛</span> {c.capital}
              </span>
            )}
            {c.region && <span className="pill">{c.region}</span>}
            {c.subregion && (
              <span className="pill" style={{ color: 'var(--text-muted)' }}>
                {c.subregion}
              </span>
            )}
            {c.unMember && (
              <span className="pill" style={{ color: '#0D9488', borderColor: 'rgba(13,148,136,0.25)', background: 'rgba(13,148,136,0.06)' }}>
                🌐 UN Member
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick-stat row — 3 columns with dividers */}
      <motion.div
        variants={tileContainer}
        initial="hidden"
        animate="show"
        className="relative mt-8 grid grid-cols-3 divide-x"
        style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem' }}
      >
        {[
          { label: 'Population', value: c.population ? compact(c.population) : '—', icon: '👥' },
          { label: 'GDP',        value: formatMetric(d.economy.gdp, 'usd'),          icon: '💵' },
          { label: 'Per Capita', value: formatMetric(d.economy.gdpPerCapita, 'usd-pc'), icon: '📈' },
        ].map((s) => (
          <motion.div
            key={s.label}
            variants={tileItem}
            className="px-4 first:pl-0 last:pr-0"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              <span>{s.icon}</span>
              {s.label}
            </div>
            <div
              className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl"
              style={{ color: 'var(--text)' }}
            >
              {s.value}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

function HeroSkeleton() {
  return (
    <div
      className="rounded-3xl border p-6 sm:p-8"
      style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="skeleton h-24 w-36 rounded-2xl" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-12 w-1/2 rounded-xl" />
          <div className="skeleton h-4 w-1/3 rounded-lg" />
          <div className="skeleton h-6 w-48 rounded-full" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-16 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ── Detail row inside overview card ─────────────────────────────────────────
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b py-3 last:border-0" style={{ borderColor: 'var(--line)' }}>
      <div
        className="text-xs font-medium uppercase tracking-wider"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </div>
      <div className="mt-0.5 text-sm font-medium" style={{ color: 'var(--text)' }}>
        {value}
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export function CountryPage() {
  const { code = '' } = useParams();
  const { data: d, loading, error, retry } = useAsync(() => api.dashboard(code), [code]);

  // Chart data helpers (only when d is available)
  const gdpGrowthData = d?.economy.gdpGrowth.value != null
    ? [{ name: 'GDP Growth', value: d.economy.gdpGrowth.value }]
    : [];

  const lifeExpPct  = d?.society.lifeExpectancy.value != null
    ? Math.min((d.society.lifeExpectancy.value / 90) * 100, 100)
    : null;

  const literacyPct = d?.society.literacyRate.value ?? null;

  const gdpPcPct = d?.economy.gdpPerCapita.value != null
    ? Math.min((d.economy.gdpPerCapita.value / 120_000) * 100, 100)
    : null;

  return (
    <PageTransition>
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium transition hover:opacity-80"
        style={{ color: 'var(--text-muted)' }}
      >
        ← Back to explore
      </Link>

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : loading || !d ? (
        <>
          <HeroSkeleton />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <TileSkeleton key={i} />)}
          </div>
        </>
      ) : (
        <>
          <Hero d={d} />

          {/* ── Overview ──────────────────────────────────────────── */}
          <section className="mt-12">
            <Reveal>
              <SectionHeader title="Overview" hint="Geography & Identity" />
            </Reveal>
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Details card */}
              <Reveal className="lg:col-span-2">
                <div
                  className="floating p-6"
                  style={{ background: 'var(--surface)' }}
                >
                  <div className="grid sm:grid-cols-2 sm:gap-x-8">
                    <Detail label="Capital"    value={d.country.capital ?? 'Not Reported'} />
                    <Detail label="Region"     value={d.country.region ?? 'Not Reported'} />
                    <Detail label="Subregion"  value={d.country.subregion ?? 'Not Reported'} />
                    <Detail label="Area"       value={formatMetric(d.society.area, 'area')} />
                    <Detail
                      label="Languages"
                      value={d.country.languages.length ? d.country.languages.join(', ') : 'Not Reported'}
                    />
                    <Detail
                      label="Currencies"
                      value={
                        d.country.currencies.length
                          ? d.country.currencies
                              .map((c) => `${c.name ?? c.code}${c.symbol ? ` (${c.symbol})` : ''}`)
                              .join(', ')
                          : 'Not Reported'
                      }
                    />
                    <Detail
                      label="Timezones"
                      value={d.country.timezones?.length ? d.country.timezones.join(', ') : 'Not Reported'}
                    />
                    <Detail
                      label="Driving side"
                      value={d.country.drivingSide ? `${d.country.drivingSide} side` : 'Not Reported'}
                    />
                  </div>
                </div>
              </Reveal>

              {/* Geospatial profile silhouette */}
              <Reveal delay={0.06}>
                <div
                  className="floating flex h-full flex-col p-6 min-h-[220px]"
                  style={{ background: 'var(--surface)' }}
                >
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      GEOSPATIAL PROFILE
                    </div>
                  </div>
                  <div className="flex-1">
                    <CountrySilhouette ccn3={d.country.ccn3} name={d.country.name} />
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ── Economy ───────────────────────────────────────────── */}
          <section className="mt-14">
            <Reveal>
              <SectionHeader title="Economy" hint="World Bank" />
            </Reveal>

            <motion.div
              variants={tileContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              <motion.div variants={tileItem}>
                <StatTile label="GDP" metric={d.economy.gdp} unit="usd" icon="💵" accent />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="GDP per Capita" metric={d.economy.gdpPerCapita} unit="usd-pc" icon="📈" />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="GDP Growth" metric={d.economy.gdpGrowth} unit="percent" icon="🚀" />
              </motion.div>
            </motion.div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Reveal delay={0.05}>
                <GlassChart
                  title="GDP Growth Rate"
                  subtitle={
                    d.economy.gdpGrowth.value != null
                      ? `${d.economy.gdpGrowth.value > 0 ? '+' : ''}${d.economy.gdpGrowth.value.toFixed(2)}% · ${d.economy.gdpGrowth.year ?? 'latest'} · World avg +${WORLD_GDP_GROWTH_AVG}%`
                      : 'Not reported by World Bank'
                  }
                  height={200}
                >
                  {gdpGrowthData.length > 0 ? (
                    <GrowthBar data={gdpGrowthData} globalAvg={WORLD_GDP_GROWTH_AVG} />
                  ) : (
                    <div className="grid h-full place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Not Reported
                    </div>
                  )}
                </GlassChart>
              </Reveal>
              <Reveal delay={0.1}>
                <GlassChart
                  title="GDP per Capita"
                  subtitle="Relative to $120k ceiling (Luxembourg benchmark)"
                  height={200}
                >
                  {gdpPcPct != null ? (
                    <GaugeArc
                      pct={gdpPcPct}
                      label={`$${(d.economy.gdpPerCapita.value! / 1000).toFixed(1)}k`}
                      sub={d.economy.gdpPerCapita.year ? `as of ${d.economy.gdpPerCapita.year}` : 'latest'}
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Not Reported
                    </div>
                  )}
                </GlassChart>
              </Reveal>
            </div>
          </section>

          {/* ── Society ───────────────────────────────────────────── */}
          <section className="mt-14">
            <Reveal>
              <SectionHeader title="Society" hint="People & Life" />
            </Reveal>

            <motion.div
              variants={tileContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              <motion.div variants={tileItem}>
                <StatTile label="Population" metric={d.society.population} unit="people" icon="👥" accent />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="Population Growth" metric={d.society.populationGrowth} unit="percent" icon="📊" />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="Life Expectancy" metric={d.society.lifeExpectancy} unit="years" icon="❤️" />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="Literacy Rate" metric={d.society.literacyRate} unit="percent" icon="📚" />
              </motion.div>
              <motion.div variants={tileItem}>
                <StatTile label="Area" metric={d.society.area} unit="area" icon="🗺️" />
              </motion.div>
              <motion.div variants={tileItem}>
                <div
                  className="floating p-6"
                  style={{ background: 'var(--surface)' }}
                >
                  <div className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Languages</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {d.society.languages.length ? (
                      d.society.languages.map((l) => (
                        <span key={l} className="pill">{l}</span>
                      ))
                    ) : (
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Not Reported</span>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <Reveal delay={0.05}>
                <GlassChart
                  title="Life Expectancy"
                  subtitle="As a share of 90-year WHO benchmark"
                  height={200}
                >
                  {lifeExpPct != null ? (
                    <GaugeArc
                      pct={lifeExpPct}
                      label={`${d.society.lifeExpectancy.value!.toFixed(1)} yrs`}
                      sub={d.society.lifeExpectancy.year ? `as of ${d.society.lifeExpectancy.year}` : 'latest'}
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Not Reported
                    </div>
                  )}
                </GlassChart>
              </Reveal>
              <Reveal delay={0.1}>
                <GlassChart
                  title="Literacy Rate"
                  subtitle="Adults who can read and write"
                  height={200}
                >
                  {literacyPct != null ? (
                    <MiniBar
                      data={[
                        { name: 'Literate',   value: literacyPct,                    label: `${literacyPct.toFixed(1)}%`,                    highlight: true },
                        { name: 'Illiterate', value: Math.max(0, 100 - literacyPct), label: `${Math.max(0, 100 - literacyPct).toFixed(1)}%` },
                      ]}
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Not Reported
                    </div>
                  )}
                </GlassChart>
              </Reveal>
            </div>
          </section>

          {/* ── Technology ────────────────────────────────────────── */}
          <section className="mt-14">
            <Reveal>
              <SectionHeader title="Technology" hint="Connectivity" />
            </Reveal>
            <div className="grid gap-6 lg:grid-cols-3">
              <Reveal className="lg:col-span-1">
                <StatTile label="Internet Usage" metric={d.technology.internetUsage} unit="percent" icon="🌐" accent />
              </Reveal>
              <Reveal className="lg:col-span-2" delay={0.05}>
                <GlassChart
                  title="Connectivity"
                  subtitle="Share of population using the internet"
                  height={200}
                >
                  {d.technology.internetUsage.value !== null ? (
                    <MiniBar
                      data={[
                        { name: 'Online',  value: d.technology.internetUsage.value,          label: `${d.technology.internetUsage.value.toFixed(1)}%`,          highlight: true },
                        { name: 'Offline', value: 100 - d.technology.internetUsage.value,    label: `${(100 - d.technology.internetUsage.value).toFixed(1)}%` },
                      ]}
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Not Reported
                    </div>
                  )}
                </GlassChart>
              </Reveal>
            </div>
          </section>

          {/* CTA row */}
          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              to={`/compare?a=${d.country.code}`}
              className="rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #0D9488)' }}
            >
              Compare {d.country.name} →
            </Link>
            <Link
              to="/rankings"
              className="rounded-xl border px-5 py-3 text-sm font-semibold transition hover:bg-primary/5 hover:border-primary/30"
              style={{ borderColor: 'var(--line)', color: 'var(--text)' }}
            >
              See rankings
            </Link>
          </div>
        </>
      )}
    </PageTransition>
  );
}
