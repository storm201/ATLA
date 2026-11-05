import { useEffect, useRef, useState } from 'react';

interface Options {
  duration?: number;
  decimals?: number;
  enabled?: boolean;
}

/** Smoothly animates a number from 0 to `target` once it becomes enabled. */
export function useCountUp(target: number | null, opts: Options = {}): number {
  const { duration = 1100, decimals = 0, enabled = true } = opts;
  const [value, setValue] = useState(0);
  const frame = useRef<number>();

  useEffect(() => {
    if (target === null || !enabled) {
      setValue(target ?? 0);
      return;
    }
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const raw = target * eased;
      const factor = Math.pow(10, decimals);
      setValue(Math.round(raw * factor) / factor);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, duration, decimals, enabled]);

  return value;
}
