import type {
  CompareResponse,
  CountryDetail,
  CountryLite,
  Dashboard,
  RankingMetric,
  RankingRow,
} from '@/types';

const BASE = '/api';

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new ApiError(message, res.status);
  }
  return res.json() as Promise<T>;
}

// Simple in-memory cache to avoid duplicate calls within a session.
const memo = new Map<string, Promise<unknown>>();
function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (!memo.has(key)) {
    const p = fn().catch((err) => {
      memo.delete(key);
      throw err;
    });
    memo.set(key, p);
  }
  return memo.get(key) as Promise<T>;
}

export const api = {
  countries: () => cached('countries', () => request<CountryLite[]>('/countries')),

  country: (code: string) =>
    cached(`country:${code}`, () => request<CountryDetail>(`/countries/${code}`)),

  dashboard: (code: string) =>
    cached(`dashboard:${code}`, () => request<Dashboard>(`/countries/${code}/dashboard`)),

  rankings: (metric: RankingMetric) =>
    cached(`rankings:${metric}`, () => request<RankingRow[]>(`/rankings/${metric}`)),

  compare: (a: string, b: string) =>
    request<CompareResponse>(`/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`),
};

export { ApiError };
