import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import { CountryCard } from '@/components/CountryCard';
import { PageTransition } from '@/components/layout/PageTransition';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import { useFavorites } from '@/hooks/useFavorites';
import type { CountryLite } from '@/types';

export function FavoritesPage() {
  const { codes } = useFavorites();
  const [all, setAll] = useState<CountryLite[] | null>(null);

  useEffect(() => {
    api.countries().then(setAll).catch(() => setAll([]));
  }, []);

  const loading = all === null;
  const byCode = new Map((all ?? []).map((c) => [c.code, c]));
  const favorites = codes.map((c) => byCode.get(c)).filter((c): c is CountryLite => !!c);

  return (
    <PageTransition>
      <Reveal>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Favorites</h1>
        <p className="mt-2 text-white/40">
          {codes.length > 0
            ? `${codes.length} saved ${codes.length === 1 ? 'country' : 'countries'}.`
            : 'Countries you save appear here.'}
        </p>
      </Reveal>

      {loading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            icon="★"
            title="No favorites yet"
            description="Tap the star on any country to save it for quick access."
            action={
              <Link
                to="/"
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
              >
                Explore countries
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((c, i) => (
            <CountryCard key={c.code} country={c} index={i} />
          ))}
        </div>
      )}
    </PageTransition>
  );
}
