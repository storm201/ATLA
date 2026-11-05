import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import { CountryCard } from '@/components/CountryCard';

import { CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import { CountUpNumber } from '@/components/ui/CountUpNumber';
import { useAsync } from '@/hooks/useAsync';
import { useTheme } from '@/hooks/useTheme';
import { FEATURED_CODES, POPULAR_CODES, REGIONS } from '@/lib/constants';
import type { CountryLite } from '@/types';

// Code-split the heavy 3D / map modules so the initial paint stays light.
const Globe = lazy(() => import('@/components/globe/Globe').then((m) => ({ default: m.Globe })));
const WorldExplorer = lazy(() =>
  import('@/components/globe/WorldExplorer').then((m) => ({ default: m.WorldExplorer })),
);

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-20">
      <Reveal>
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-white/40">{subtitle}</p>}
        </div>
      </Reveal>
      {children}
    </section>
  );
}

interface HomePageProps {
  entered: boolean;
  setEntered: (e: boolean) => void;
}

export function HomePage({ entered, setEntered }: HomePageProps) {
  const { data, loading, error, retry } = useAsync(() => api.countries(), []);
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const adaptiveGlass = isDark
    ? {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      color: '#FFFFFF',
    }
    : {
      background: 'rgba(0, 0, 0, 0.05)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(0, 0, 0, 0.1)',
      color: '#0F172A',
    };

  const byCode = useMemo(() => {
    const m = new Map<string, CountryLite>();
    (data ?? []).forEach((c) => m.set(c.code, c));
    return m;
  }, [data]);

  const pick = (codes: string[]) =>
    codes.map((c) => byCode.get(c)).filter((c): c is CountryLite => !!c);

  const snapshot = useMemo(() => {
    if (!data) return null;
    const totalPop = data.reduce((s, c) => s + (c.population ?? 0), 0);
    const totalArea = data.reduce((s, c) => s + (c.area ?? 0), 0);
    const regions = new Set(data.map((c) => c.region).filter(Boolean)).size;
    return { countries: data.length, totalPop, totalArea, regions };
  }, [data]);

  return (
    <>
      {/* ============ Full-screen hero (globe -> map) ============ */}
      <section className="relative h-screen w-full overflow-hidden">
        <AnimatePresence mode="wait">
          {!entered ? (
            <motion.div
              key="globe"
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Suspense fallback={null}>
                <Globe onEnter={() => setEntered(true)} />
              </Suspense>

              {/* Fix 1 — always-dark top + bottom vignette, independent of light/dark theme */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(3,7,18,0.72) 0%, transparent 40%, rgba(3,7,18,0.55) 100%)',
                }}
              />

              {/* Fix 4 — radial dimming overlay centred on the text zone */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[55%]"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 30%, rgba(3,7,18,0.45) 0%, transparent 80%)',
                }}
              />

              {/* Floating stats widgets on left/right at the top */}
              <div className="absolute left-[5%] top-[15%] z-20 hidden md:block pointer-events-auto">
                <div
                  className="rounded-2xl border border-white/10 p-6 backdrop-blur-md w-48 shadow-soft"
                  style={{ background: 'rgba(10, 15, 26, 0.45)' }}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Countries Tracked
                  </div>
                  <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                    {data ? data.length : '195'}
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <span>↑</span> Real-time
                  </div>
                </div>
              </div>

              <div className="absolute right-[5%] top-[15%] z-20 hidden md:block pointer-events-auto">
                <div
                  className="rounded-2xl border border-white/10 p-6 backdrop-blur-md w-48 shadow-soft"
                  style={{ background: 'rgba(10, 15, 26, 0.45)' }}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Data Points
                  </div>
                  <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                    {data ? (data.length * 7).toLocaleString() : '1.3K+'}
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <span>↑</span> Active metrics
                  </div>
                </div>
              </div>

              {/* Landing Hero bottom elements */}
              <div className="pointer-events-none absolute inset-x-0 bottom-8 lg:bottom-[10%] z-20 flex flex-col justify-end gap-6 px-6 lg:px-[8%] lg:flex-row lg:items-end lg:justify-between">
                {/* Left: Brand Name */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto flex flex-col"
                >
                  <h1
                    className="font-light tracking-tighter text-white select-none"
                    style={{
                      fontSize: 'clamp(5rem, 13vw, 10rem)',
                      lineHeight: 0.85,
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Atla<span className="text-[#4F46E5] font-semibold ml-0.5">*</span>
                  </h1>
                </motion.div>

                {/* Right: Tagline & CTA */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto flex flex-col gap-4 text-left w-full max-w-[320px]"
                >
                  <p
                    className="text-slate-300 leading-relaxed font-light text-xs sm:text-sm"
                    style={{ opacity: 0.85 }}
                  >
                    Atla is a global country intelligence platform. Explore, compare, and understand world economies, societies, and technologies through clean, reliable, and real-time data.
                  </p>
                  <button
                    onClick={() => setEntered(true)}
                    className="rounded-full px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] self-start"
                    style={{
                      background: 'linear-gradient(90deg, #3B82F6 0%, #6366F1 50%, #8B5CF6 100%)',
                    }}
                  >
                    Explore the World →
                  </button>
                  <span className="text-xs text-white/40">
                    Drag globe to spin · Click to enter
                  </span>
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="map"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {data ? (
                <Suspense fallback={<div className="grid h-full place-items-center"><div className="h-40 w-40 animate-pulse rounded-full border border-line bg-surface" /></div>}>
                  <WorldExplorer countries={data} />
                </Suspense>
              ) : (
                <div className="grid h-full place-items-center"><div className="h-40 w-40 animate-pulse rounded-full border border-line bg-surface" /></div>
              )}

              <button
                onClick={() => setEntered(false)}
                className="absolute right-4 top-4 z-20 rounded-lg px-3 py-1.5 text-sm font-medium transition hover:scale-[1.02]"
                style={adaptiveGlass}
              >
                ↺ Back to globe
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {loading && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-40 w-40 animate-pulse rounded-full border border-line bg-surface" />
          </div>
        )}
      </section>

      {/* ============ Discovery sections (always below the hero) ============ */}
      <div className="mx-auto w-full max-w-6xl px-5 pb-10">
        {error && (
          <div className="mt-10">
            <ErrorState message={error} onRetry={retry} />
          </div>
        )}

        {!error && (
          <Section title="Featured Countries" subtitle="A curated starting point.">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
                : pick(FEATURED_CODES).map((c, i) => <CountryCard key={c.code} country={c} index={i} />)}
            </div>
          </Section>
        )}

        {!error && (
          <Section title="Global Snapshot" subtitle="The world at a glance.">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {[
                { label: 'Countries', value: snapshot?.countries ?? null, display: 'full' as const, suffix: '' },
                { label: 'People', value: snapshot?.totalPop ?? null, display: 'compact' as const, suffix: '' },
                { label: 'Land area', value: snapshot?.totalArea ?? null, display: 'compact' as const, suffix: ' km²' },
                { label: 'Regions', value: snapshot?.regions ?? null, display: 'full' as const, suffix: '' },
              ].map((s, i) => (
                <Reveal key={s.label} delay={i * 0.05}>
                  <div className="floating p-6">
                    <div className="text-sm text-white/40">{s.label}</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                      {loading ? (
                        <span className="text-white/20">—</span>
                      ) : (
                        <CountUpNumber
                          value={s.value}
                          display={s.display}
                          suffix={s.suffix}
                          decimals={s.display === 'compact' ? 2 : 0}
                        />
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Section>
        )}

        {!error && (
          <Section title="Explore by Region" subtitle="Discover the world, continent by continent.">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {REGIONS.map((r, i) => {
                const count = (data ?? []).filter((c) => c.region === r.name).length;
                return (
                  <Reveal key={r.name} delay={i * 0.05}>
                    <Link
                      to={`/rankings?region=${encodeURIComponent(r.name)}`}
                      className="group floating flex items-center gap-4 p-6 transition hover:-translate-y-1 hover:border-white/15"
                    >
                      <span className="text-3xl">{r.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-lg font-semibold">{r.name}</div>
                        <div className="text-sm text-white/40">
                          {loading ? '…' : `${count} countries`}
                        </div>
                      </div>
                      <span className="ml-auto text-white/20 transition group-hover:translate-x-1 group-hover:text-white/50">
                        →
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </Section>
        )}

        {!error && (
          <Section title="Popular Countries" subtitle="Where people explore most.">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
                : pick(POPULAR_CODES).map((c, i) => <CountryCard key={c.code} country={c} index={i} />)}
            </div>
          </Section>
        )}
      </div>


    </>
  );
}
