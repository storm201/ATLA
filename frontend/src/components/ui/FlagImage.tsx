import { useState } from 'react';

interface FlagImageProps {
  src: string;
  alt?: string;
  className?: string;
}

/** Flag with graceful fallback + soft framing. */
export function FlagImage({ src, alt, className = '' }: FlagImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`grid place-items-center bg-white/5 text-white/30 ${className}`}
        aria-hidden
      >
        🏳️
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? 'Flag'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
