import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  /** If true, renders a gradient left-bar accent that sweeps in on reveal. */
  accent?: boolean;
}

/** Scroll-reveal wrapper: subtle fade + rise when entering the viewport.
 *  Pass `accent` to also show a gradient left-bar on the first child element.
 */
export function Reveal({ children, delay = 0, y = 18, className, accent = false }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {accent ? <div className="reveal-accent-bar">{children}</div> : children}
    </motion.div>
  );
}
