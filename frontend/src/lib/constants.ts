import type { RankingMetric } from '@/types';

export const REGIONS = [
  { name: 'Africa', emoji: '🌍', blurb: '54 nations, vast diversity' },
  { name: 'Americas', emoji: '🌎', blurb: 'North to South' },
  { name: 'Asia', emoji: '🌏', blurb: 'The largest continent' },
  { name: 'Europe', emoji: '🏛️', blurb: 'Compact and connected' },
  { name: 'Oceania', emoji: '🏝️', blurb: 'Islands and reefs' },
];

export const FEATURED_CODES = ['USA', 'JPN', 'DEU', 'IND', 'GBR', 'BRA'];
export const POPULAR_CODES = [
  'FRA',
  'CAN',
  'AUS',
  'KOR',
  'ITA',
  'ESP',
  'CHN',
  'MEX',
  'NLD',
  'CHE',
  'SGP',
  'ARE',
];

export interface MetricConfig {
  key: RankingMetric;
  label: string;
  short: string;
  unit: 'usd' | 'usd-pc' | 'percent' | 'years' | 'people';
  desc: string;
}

export const RANKING_METRICS: MetricConfig[] = [
  { key: 'population', label: 'Population', short: 'Pop.', unit: 'people', desc: 'Total inhabitants' },
  { key: 'gdp', label: 'GDP', short: 'GDP', unit: 'usd', desc: 'Gross domestic product (US$)' },
  {
    key: 'gdpPerCapita',
    label: 'GDP per Capita',
    short: 'GDP/cap',
    unit: 'usd-pc',
    desc: 'Economic output per person',
  },
  {
    key: 'lifeExpectancy',
    label: 'Life Expectancy',
    short: 'Life Exp.',
    unit: 'years',
    desc: 'Average lifespan at birth',
  },
  {
    key: 'internetUsage',
    label: 'Internet Usage',
    short: 'Internet',
    unit: 'percent',
    desc: 'Population using the internet',
  },
  {
    key: 'literacyRate',
    label: 'Literacy Rate',
    short: 'Literacy',
    unit: 'percent',
    desc: 'Adult literacy rate',
  },
];

export const COMPARE_METRICS = [
  { key: 'population', label: 'Population', unit: 'people' as const, higherIsBetter: true },
  { key: 'area', label: 'Area', unit: 'area' as const, higherIsBetter: true },
  { key: 'gdp', label: 'GDP', unit: 'usd' as const, higherIsBetter: true },
  { key: 'gdpPerCapita', label: 'GDP per Capita', unit: 'usd-pc' as const, higherIsBetter: true },
  {
    key: 'lifeExpectancy',
    label: 'Life Expectancy',
    unit: 'years' as const,
    higherIsBetter: true,
  },
  {
    key: 'internetUsage',
    label: 'Internet Usage',
    unit: 'percent' as const,
    higherIsBetter: true,
  },
  { key: 'literacyRate', label: 'Literacy Rate', unit: 'percent' as const, higherIsBetter: true },
];
