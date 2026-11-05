import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CountryLite } from '@/types';
import { api } from '@/api/client';
import { FlagImage } from './ui/FlagImage';

interface SearchCommandProps {
  variant?: 'hero' | 'nav' | 'hud';
  placeholder?: string;
}

export function SearchCommand({
  variant = 'hero',
  placeholder = 'Search any country…',
}: SearchCommandProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [countries, setCountries] = useState<CountryLite[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.countries().then(setCountries).catch(() => undefined);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          (c.capital ?? '').toLowerCase().includes(q),
      )
      .slice(0, 7);
  }, [query, countries]);

  const go = (code: string) => {
    setOpen(false);
    setQuery('');
    navigate(`/country/${code}`);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = results[active];
      if (pick) go(pick.code);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const big = variant === 'hero';
  const isHud = variant === 'hud';

  return (
    <div ref={boxRef} className="relative w-full">
      <div
        className={`flex items-center gap-3 rounded-2xl transition ${
          isHud
            ? 'px-5 py-4 shadow-float'
            : big
            ? 'px-5 py-4 border border-line bg-surface-2 backdrop-blur-xl shadow-float focus-within:border-primary/50 focus-within:shadow-glow'
            : 'px-4 py-2.5 border border-line bg-surface-2 backdrop-blur-xl shadow-float focus-within:border-primary/50 focus-within:shadow-glow'
        }`}
        style={
          isHud
            ? {
                backdropFilter: 'blur(10px)',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.20)',
              }
            : undefined
        }
      >
        <span className={`text-white/40 ${isHud || big ? 'text-xl' : 'text-base'}`}>⌕</span>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          aria-label="Search countries"
          className={`w-full bg-transparent text-white placeholder:text-white/30 focus:outline-none ${
            isHud || big ? 'text-lg' : 'text-sm'
          }`}
        />
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            style={
              isHud
                ? {
                    backdropFilter: 'blur(10px)',
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255, 255, 255, 0.20)',
                  }
                : { background: 'color-mix(in srgb, var(--bg) 96%, transparent)' }
            }
            className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-line p-2 shadow-float backdrop-blur-2xl"
          >
            {results.map((c, i) => (
              <button
                key={c.code}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.code)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  i === active ? 'bg-white/8' : 'hover:bg-white/5'
                }`}
              >
                <div className="h-7 w-10 shrink-0 overflow-hidden rounded-lg border border-line">
                  <FlagImage src={c.flag} alt={c.flagAlt} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{c.name}</div>
                  <div className="truncate text-xs text-white/40">
                    {c.capital ?? '—'} · {c.region ?? 'Unknown'}
                  </div>
                </div>
                <span className="ml-auto text-xs text-white/30">{c.code}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
