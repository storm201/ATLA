import { motion } from 'framer-motion';
import { useFavorites } from '@/hooks/useFavorites';

interface FavoriteButtonProps {
  code: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function FavoriteButton({ code, size = 'md', className = '' }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(code);
  const dim = size === 'sm' ? 'h-8 w-8 text-sm' : 'h-10 w-10 text-base';

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(code);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      title={active ? 'Remove from favorites' : 'Add to favorites'}
      className={`grid ${dim} place-items-center rounded-full border border-line backdrop-blur transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
        active
          ? 'bg-primary/20 text-primary shadow-glow'
          : 'bg-black/30 text-white/50 hover:text-white'
      } ${className}`}
    >
      {active ? '★' : '☆'}
    </motion.button>
  );
}
