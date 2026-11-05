import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { useCountUp } from '@/hooks/useCountUp';
import { compact, fullNumber } from '@/lib/format';

type Display = 'compact' | 'full' | 'fixed';

interface CountUpNumberProps {
  value: number | null;
  prefix?: string;
  suffix?: string;
  display?: Display;
  decimals?: number;
  fallback?: string;
  className?: string;
}

/** Animated count-up number that triggers when scrolled into view. */
export function CountUpNumber({
  value,
  prefix = '',
  suffix = '',
  display = 'compact',
  decimals = 0,
  fallback = 'Not Reported',
  className,
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const animated = useCountUp(value, { decimals, enabled: inView });

  if (value === null) {
    return <span className={`text-white/30 ${className ?? ''}`}>{fallback}</span>;
  }

  let text: string;
  if (display === 'compact') text = compact(animated, decimals);
  else if (display === 'full') text = fullNumber(animated);
  else text = animated.toFixed(decimals);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
