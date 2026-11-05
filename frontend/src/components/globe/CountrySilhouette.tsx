import { useMemo } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { getCountryFeatures } from '@/lib/geo';

interface CountrySilhouetteProps {
  ccn3?: string | null;
  name: string;
}

export function CountrySilhouette({ ccn3, name }: CountrySilhouetteProps) {
  const features = useMemo(() => getCountryFeatures(), []);

  const feature = useMemo(() => {
    if (ccn3) {
      const match = features.find(
        (f) => f.id != null && parseInt(String(f.id), 10) === parseInt(ccn3, 10),
      );
      if (match) return match;
    }
    // Fallback to name matching
    return features.find((f) => f.properties.name.toLowerCase() === name.toLowerCase());
  }, [features, ccn3, name]);

  const pathData = useMemo(() => {
    if (!feature) return null;
    const width = 240;
    const height = 200;
    const pad = 12;

    const projection = geoMercator().fitExtent(
      [
        [pad, pad],
        [width - pad, height - pad],
      ],
      feature as never,
    );
    const pathGen = geoPath(projection);
    return pathGen(feature) ?? null;
  }, [feature]);

  if (!feature || !pathData) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-white/30">
        Silhouette not available
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center p-2">
      <svg viewBox="0 0 240 200" className="h-full w-full max-h-[160px]">
        <defs>
          {/* Silhouette landmass linear gradient */}
          <linearGradient id="silhouette-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0a1128" />
            <stop offset="100%" stopColor="#1e3a47" />
          </linearGradient>

          {/* Glowing silhouette filter */}
          <filter id="silhouette-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="4.0" floodColor="#6366F1" floodOpacity="0.55" />
          </filter>
        </defs>

        <path
          d={pathData}
          fill="url(#silhouette-gradient)"
          stroke="rgba(255, 255, 255, 0.35)"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          filter="url(#silhouette-glow)"
        />
      </svg>
    </div>
  );
}
