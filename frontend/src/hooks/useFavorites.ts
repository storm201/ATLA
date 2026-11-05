import { useCallback, useEffect, useState } from 'react';

const KEY = 'atla:favorites';

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

// Cross-component sync via a lightweight event.
const EVENT = 'atla:favorites-changed';

export function useFavorites() {
  const [codes, setCodes] = useState<string[]>(read);

  useEffect(() => {
    const sync = () => setCodes(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const persist = useCallback((next: string[]) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    setCodes(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const isFavorite = useCallback((code: string) => codes.includes(code), [codes]);

  const toggle = useCallback(
    (code: string) => {
      const next = codes.includes(code)
        ? codes.filter((c) => c !== code)
        : [code, ...codes];
      persist(next);
    },
    [codes, persist],
  );

  return { codes, isFavorite, toggle };
}
