import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoProjection } from 'd3-geo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CountryLite, RankingRow } from '@/types';
import { api } from '@/api/client';
import { getCountryFeatures, CONTINENT_META, type CountryFeature } from '@/lib/geo';
import { compact } from '@/lib/format';
import { useTheme } from '@/hooks/useTheme';

interface WorldExplorerProps {
  countries: CountryLite[];
}

type Focus = { level: 'world' } | { level: 'continent'; continent: string };

const WIDTH = 980;
const HEIGHT = 560;
const PAD = 28;

interface ContinentStats {
  continent: string;
  count: number;
  population: number;
  area: number;
  top: { name: string; code: string; value: number }[];
}

export function WorldExplorer({ countries }: WorldExplorerProps) {
  const navigate = useNavigate();
  const [focus, setFocus] = useState<Focus>({ level: 'world' });
  const [overlay, setOverlay] = useState<ContinentStats | null>(null);
  const [gdp, setGdp] = useState<RankingRow[] | null>(null);
  const [pulse, setPulse] = useState<{ x: number; y: number; key: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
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

  const activeGlass = isDark
    ? {
        background: 'rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        color: '#FFFFFF',
      }
    : {
        background: 'rgba(0, 0, 0, 0.12)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 0, 0, 0.2)',
        color: '#0F172A',
      };

  const features = useMemo(() => getCountryFeatures(), []);

  useEffect(() => {
    api.rankings('gdp').then(setGdp).catch(() => setGdp([]));
  }, []);

  const byNumeric = useMemo(() => {
    const m = new Map<number, CountryLite>();
    countries.forEach((c) => {
      if (c.ccn3) m.set(parseInt(c.ccn3, 10), c);
    });
    return m;
  }, [countries]);

  const countryForFeature = useMemo(
    () => (f: CountryFeature): CountryLite | undefined =>
      f.id != null ? byNumeric.get(parseInt(String(f.id), 10)) : undefined,
    [byNumeric],
  );

  const visibleFeatures = useMemo(() => {
    if (focus.level === 'world') return features;
    return features.filter((f) => countryForFeature(f)?.region === focus.continent);
  }, [features, focus, countryForFeature]);

  const projection = useMemo<GeoProjection>(() => {
    const proj = geoMercator();
    const collection = {
      type: 'FeatureCollection' as const,
      features: focus.level === 'world' ? features : visibleFeatures,
    };
    proj.fitExtent(
      [
        [PAD, PAD],
        [WIDTH - PAD, HEIGHT - PAD],
      ],
      collection as never,
    );
    return proj;
  }, [focus, features, visibleFeatures]);

  const pathGen = useMemo(() => geoPath(projection), [projection]);

  const projectedFeatures = useMemo(() => {
    return visibleFeatures
      .map((f) => {
        const c = countryForFeature(f);
        const d = pathGen(f) ?? undefined;
        const centroid = d ? pathGen.centroid(f) : null;
        const area = d ? pathGen.area(f) : 0;
        return {
          feature: f,
          country: c,
          d,
          centroid,
          area,
        };
      })
      .filter((item): item is typeof item & { d: string } => item.d !== undefined);
  }, [visibleFeatures, pathGen, countryForFeature]);

  const continentStats = (continent: string): ContinentStats => {
    const list = countries.filter((c) => c.region === continent);
    const codes = new Set(list.map((c) => c.code));
    const top = (gdp ?? [])
      .filter((r) => codes.has(r.code))
      .slice(0, 3)
      .map((r) => ({ name: r.name, code: r.code, value: r.value }));
    return {
      continent,
      count: list.length,
      population: list.reduce((s, c) => s + (c.population ?? 0), 0),
      area: list.reduce((s, c) => s + (c.area ?? 0), 0),
      top,
    };
  };


  const handleClick = (f: CountryFeature) => {
    const c = countryForFeature(f);
    
    // Calculate centroid for the radiating pulse ring
    const centroid = pathGen.centroid(f);
    if (centroid && isFinite(centroid[0]) && isFinite(centroid[1])) {
      setPulse({ x: centroid[0], y: centroid[1], key: Date.now() });
    }

    if (focus.level === 'world') {
      const reg = c?.region;
      if (reg) {
        setTimeout(() => {
          setFocus({ level: 'continent', continent: reg });
          setOverlay(continentStats(reg));
          onLeave();
        }, 300);
      }
    } else if (c) {
      setTimeout(() => {
        navigate(`/country/${c.code}`);
      }, 350);
    }
  };

  const onEnter = (f: CountryFeature, e: React.MouseEvent) => {
    const c = countryForFeature(f);
    const name = c?.name ?? f.properties.name;
    
    if (tooltipRef.current) {
      const nameEl = tooltipRef.current.querySelector('.tooltip-name');
      if (nameEl) {
        nameEl.textContent = name;
      }
      tooltipRef.current.style.display = 'block';
      tooltipRef.current.style.opacity = '1';
    }
    updateTooltip(e);
  };

  const onLeave = () => {
    if (tooltipRef.current) {
      tooltipRef.current.style.opacity = '0';
      tooltipRef.current.style.display = 'none';
    }
  };

  const updateTooltip = (e: React.MouseEvent) => {
    if (!containerRef.current || !tooltipRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    tooltipRef.current.style.left = `${x}px`;
    tooltipRef.current.style.top = `${y - 12}px`;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    updateTooltip(e);
  };

  return (
    <div ref={containerRef} onMouseMove={onMouseMove} className="relative h-full w-full">
      {/* Breadcrumb / back control */}
      <div className="absolute left-4 top-4 z-20 flex items-center gap-2 text-sm">
        <button
          onClick={() => {
            setFocus({ level: 'world' });
            setOverlay(null);
          }}
          className="rounded-xl px-3 py-1.5 font-medium transition hover:scale-[1.02]"
          style={focus.level === 'world' ? activeGlass : adaptiveGlass}
        >
          🌐 World
        </button>
        {focus.level === 'continent' && (
          <>
            <span className="text-white/30">/</span>
            <span
              className="rounded-xl px-3 py-1.5 font-medium"
              style={activeGlass}
            >
              {CONTINENT_META[focus.continent]?.emoji} {focus.continent}
            </span>
          </>
        )}
      </div>

      {/* Map */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        onMouseLeave={onLeave}
      >
        <defs>
          <style>{`
            .country-group .layer-backlit {
              transform: scale(1);
              transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            }
            .country-group:hover .layer-backlit {
              transform: scale(1.02);
            }
            .country-group .layer-glow {
              transform: scale(1);
              opacity: 0;
              transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), opacity 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
              pointer-events: none;
            }
            .country-group:hover .layer-glow {
              transform: scale(1.02);
              opacity: 0.45;
            }
            .country-group .layer-landmass {
              transform: scale(1);
              fill: url(#country-gradient);
              stroke: var(--stroke-color);
              transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), fill 0.3s ease, stroke 0.3s ease;
            }
            .country-group:hover .layer-landmass {
              transform: scale(1.02);
              fill: rgba(99, 102, 241, 0.85);
              stroke: var(--stroke-hover);
            }
          `}</style>

          {/* Spotlight gradient background */}
          <radialGradient id="ocean-gradient" cx="50%" cy="50%" r="70%">
            <stop offset="0%"   stopColor={isDark ? '#1a2a3a' : '#f0f9ff'} stopOpacity="1" />
            <stop offset="100%" stopColor={isDark ? '#0a0f1a' : '#bae6fd'} stopOpacity="1" />
          </radialGradient>

          {/* Country landmass linear gradient */}
          <linearGradient id="country-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#0a1128' : '#ffffff'} />
            <stop offset="100%" stopColor={isDark ? '#1e3a47' : '#f1f5f9'} />
          </linearGradient>

          {/* Country elevation shadow */}
          <filter id="country-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor={isDark ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.12)'} />
          </filter>
        </defs>

        {/* Ocean background */}
        <rect
          width={WIDTH}
          height={HEIGHT}
          fill="var(--bg)"
          rx="12"
        />

        {/* Countries */}
        <AnimatePresence mode="wait">
          <motion.g
            key={focus.level === 'world' ? 'world' : focus.continent}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'center' }}
            filter="url(#country-shadow)"
          >
            {projectedFeatures.map((item, i) => {
              const f = item.feature;
              const c = item.country;
              const clickable = !!c;
              const d = item.d;

              const transformOrigin =
                item.centroid && isFinite(item.centroid[0]) && isFinite(item.centroid[1])
                  ? `${item.centroid[0]}px ${item.centroid[1]}px`
                  : 'center';

              return (
                <g
                  key={`${f.id}-${i}`}
                  className="country-group"
                  style={{
                    transformOrigin,
                    ['--stroke-color' as any]: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(15,23,42,0.15)',
                    ['--stroke-hover' as any]: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.45)',
                  }}
                >
                  {/* Layer 1: Backlit border glow (GPU-accelerated, no filters) */}
                  <path
                    d={d}
                    fill="none"
                    stroke={isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(15, 23, 42, 0.08)'}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="layer-backlit"
                  />
                  {/* Layer 2: Muted Neon Indigo hover glow (active only on hover) */}
                  <path
                    d={d}
                    className="layer-glow"
                    fill="rgba(99, 102, 241, 0.25)"
                    stroke="rgba(99, 102, 241, 0.5)"
                    strokeWidth="3.5px"
                  />
                  {/* Layer 3: Main visual landmass path */}
                  <path
                    d={d}
                    strokeWidth={1.0}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="layer-landmass"
                    style={{ willChange: 'transform' }}
                  />
                  {/* Layer 4: Stable interactive hit area (does not scale to prevent jitter feedback loops) */}
                  <path
                    d={d}
                    fill="transparent"
                    stroke="none"
                    style={{
                      cursor: clickable ? 'pointer' : 'default',
                      pointerEvents: 'auto',
                    }}
                    onMouseEnter={(e) => onEnter(f, e)}
                    onMouseLeave={onLeave}
                    onClick={() => clickable && handleClick(f)}
                  />
                </g>
              );
            })}

            {/* Country name labels in continent view */}
            {focus.level === 'continent' &&
              projectedFeatures.map((item, i) => {
                const c = item.country;
                if (!c) return null;
                const centroid = item.centroid;
                if (!centroid || !isFinite(centroid[0]) || item.area < 140) return null;
                return (
                  <text
                    key={`label-${item.feature.id}-${i}`}
                    x={centroid[0]}
                    y={centroid[1]}
                    textAnchor="middle"
                    className="pointer-events-none select-none"
                    style={{
                      fontSize: 9,
                      fill: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(15,23,42,0.9)',
                      fontWeight: 500,
                      paintOrder: 'stroke',
                      stroke: isDark ? 'rgba(3,7,18,0.75)' : 'rgba(255,255,255,0.85)',
                      strokeWidth: 2,
                    }}
                  >
                    {c.name}
                  </text>
                );
              })}
          </motion.g>
        </AnimatePresence>

        {/* Click pulse ring */}
        {pulse && (
          <circle
            key={pulse.key}
            cx={pulse.x}
            cy={pulse.y}
            className="hud-pulse-ring"
          />
        )}
      </svg>

      {/* Hover tooltip */}
      <div
        ref={tooltipRef}
        className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full transition-opacity duration-150"
        style={{
          left: 0,
          top: 0,
          opacity: 0,
          display: 'none',
        }}
      >
        <div
          className="rounded-xl border border-line px-3 py-1.5 text-center text-sm font-medium shadow-float backdrop-blur-xl"
          style={{ background: 'color-mix(in srgb, var(--bg) 90%, transparent)' }}
        >
          <span className="tooltip-name"></span>
          <div className="text-xs font-normal text-white/60">
            {focus.level === 'world' ? 'Click to zoom in' : 'Click for details'}
          </div>
        </div>
        <div
          className="mx-auto h-2 w-2 -translate-y-1 rotate-45 border-b border-r border-line"
          style={{ background: 'color-mix(in srgb, var(--bg) 90%, transparent)' }}
        />
      </div>

      {/* Continent info overlay */}
      <AnimatePresence>
        {overlay && focus.level === 'continent' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.4 }}
            className="absolute bottom-4 right-4 z-20 w-72 rounded-2xl border border-line p-5 shadow-float backdrop-blur-xl"
            style={{ background: 'color-mix(in srgb, var(--bg) 88%, transparent)' }}
          >
            <button
              onClick={() => setOverlay(null)}
              className="absolute right-3 top-3 text-white/30 transition hover:text-white"
              aria-label="Close"
            >
              ✕
            </button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{CONTINENT_META[overlay.continent]?.emoji}</span>
              <div>
                <div className="text-lg font-semibold">{overlay.continent}</div>
                <div className="text-xs text-white/40">
                  {CONTINENT_META[overlay.continent]?.blurb}
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Stat label="Countries" value={String(overlay.count)} />
              <Stat label="People" value={compact(overlay.population)} />
              <Stat label="Area" value={`${compact(overlay.area)}`} suffix="km²" />
            </div>
            {overlay.top.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 text-xs uppercase tracking-wide text-white/50">
                  Top by GDP
                </div>
                <div className="space-y-1.5">
                  {overlay.top.map((t, i) => (
                    <button
                      key={t.code}
                      onClick={() => navigate(`/country/${t.code}`)}
                      className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-white/5"
                    >
                      <span className="truncate">
                        <span className="mr-2 text-white/30">{i + 1}</span>
                        {t.name}
                      </span>
                      <span className="text-white/50">${compact(t.value)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-3 text-center text-xs text-white/50">
              Click any country on the map to explore it →
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-2 py-2">
      <div className="text-sm font-semibold leading-tight">
        {value}
        {suffix && <span className="text-xs font-normal text-white/60"> {suffix}</span>}
      </div>
      <div className="text-xs text-white/60">{label}</div>
    </div>
  );
}
