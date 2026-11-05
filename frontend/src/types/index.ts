export interface Metric {
  value: number | null;
  year: number | null;
}

export interface Currency {
  code: string;
  name: string | null;
  symbol: string | null;
}

export interface CountryLite {
  code: string;
  code2: string;
  ccn3?: string | null;
  name: string;
  officialName?: string;
  flag: string;
  flagAlt?: string;
  capital: string | null;
  population: number | null;
  area?: number | null;
  region: string | null;
  subregion: string | null;
  latlng?: [number, number] | null;
}

export interface CountryDetail extends CountryLite {
  languages: string[];
  currencies: Currency[];
  maps: string | null;
  openStreetMap?: string | null;
  latlng?: [number, number];
  timezones?: string[];
  tld?: string[];
  borders: string[];
  independent?: boolean;
  unMember?: boolean;
  drivingSide?: string;
  coatOfArms?: string | null;
}

export interface Dashboard {
  country: CountryDetail;
  economy: {
    gdp: Metric;
    gdpPerCapita: Metric;
    gdpGrowth: Metric;
    currencies: Currency[];
  };
  society: {
    population: Metric;
    populationGrowth: Metric;
    lifeExpectancy: Metric;
    literacyRate: Metric;
    languages: string[];
    area: Metric;
  };
  technology: {
    internetUsage: Metric;
  };
}

export interface CompareResponse {
  a: Dashboard;
  b: Dashboard;
}

export interface RankingRow {
  code: string;
  name: string;
  flag: string;
  region: string | null;
  value: number;
  year: number | null;
  rank: number;
}

export type RankingMetric =
  | 'population'
  | 'gdp'
  | 'gdpPerCapita'
  | 'lifeExpectancy'
  | 'internetUsage'
  | 'literacyRate';
