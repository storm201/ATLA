import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { CountryLite } from '@/types';
import { compact } from '@/lib/format';
import { FlagImage } from './ui/FlagImage';
import { FavoriteButton } from './ui/FavoriteButton';

interface CountryCardProps {
  country: CountryLite;
  index?: number;
}

export function CountryCard({ country, index = 0 }: CountryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3) }}
    >
      <Link
        to={`/country/${country.code}`}
        className="group relative block overflow-hidden rounded-3xl border p-5 transition-all duration-300"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--line)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Hover: lift + indigo border tint handled by .floating in CSS */}

        {/* Favorite button */}
        <div className="absolute right-4 top-4 z-10">
          <FavoriteButton code={country.code} size="sm" />
        </div>

        {/* Flag + name */}
        <div className="flex items-center gap-4">
          <div
            className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border shadow-soft"
            style={{ borderColor: 'var(--line)' }}
          >
            <FlagImage src={country.flag} alt={country.flagAlt} className="h-full w-full" />
          </div>
          <div className="min-w-0 pr-8">
            <h3
              className="truncate text-base font-semibold tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              {country.name}
            </h3>
            <p className="truncate text-sm" style={{ color: 'var(--text-muted)' }}>
              {country.capital ?? 'No capital'}
            </p>
          </div>
        </div>

        {/* Footer row */}
        <div
          className="mt-4 flex items-center justify-between border-t pt-4 text-sm"
          style={{ borderColor: 'var(--line)' }}
        >
          <span className="pill">{country.region ?? 'Unknown'}</span>
          <span className="font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {country.population ? compact(country.population) : '—'}
            <span className="ml-1 text-xs" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
              people
            </span>
          </span>
        </div>

        {/* Indigo accent line on hover */}
        <div
          className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 rounded-full bg-gradient-to-r from-primary to-accent transition-transform duration-300 group-hover:scale-x-100"
          style={{ transformOrigin: 'left' }}
        />
      </Link>
    </motion.div>
  );
}
