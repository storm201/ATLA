import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldTopo from '@/assets/countries-110m.json';

export interface CountryGeoProps {
  name: string;
}

export type CountryFeature = Feature<Geometry, CountryGeoProps> & { id?: string };

/** Decode the bundled TopoJSON into GeoJSON country features (memoised). */
let _features: CountryFeature[] | null = null;
export function getCountryFeatures(): CountryFeature[] {
  if (_features) return _features;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fc = feature(worldTopo as any, (worldTopo as any).objects.countries) as unknown as FeatureCollection<
    Geometry,
    CountryGeoProps
  >;
  _features = fc.features as CountryFeature[];
  return _features;
}

/** Continents we group by (matches REST Countries `region`). */
export const CONTINENTS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic'] as const;
export type Continent = (typeof CONTINENTS)[number];

export const CONTINENT_META: Record<string, { emoji: string; blurb: string }> = {
  Africa: { emoji: '🌍', blurb: '54 nations, vast diversity' },
  Americas: { emoji: '🌎', blurb: 'North to South' },
  Asia: { emoji: '🌏', blurb: 'The largest continent' },
  Europe: { emoji: '🏛️', blurb: 'Compact and connected' },
  Oceania: { emoji: '🏝️', blurb: 'Islands and reefs' },
  Antarctic: { emoji: '🧊', blurb: 'The frozen frontier' },
};
