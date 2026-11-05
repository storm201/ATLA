import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SearchCommand } from '../SearchCommand';
import { ThemeToggle } from '../ui/ThemeToggle';

const links = [
  { to: '/', label: 'Home' },
  { to: '/rankings', label: 'Rankings' },
  { to: '/compare', label: 'Compare' },
  { to: '/favorites', label: 'Favorites' },
];

export function Navbar({
  entered = false,
  setEntered,
}: {
  entered?: boolean;
  setEntered?: (e: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isLanding = location.pathname === '/' && !entered && !scrolled;
  const showSearch = !isLanding;

  const logoVariants = {
    landing: {
      left: '50%',
      top: '24%',
      x: '-50%',
      y: '-50%',
      alignItems: 'center',
      textAlign: 'center' as const,
      position: 'fixed' as const,
      opacity: 0,
    },
    docked: {
      left: '0px',
      top: '0px',
      x: '0%',
      y: '0%',
      alignItems: 'flex-start',
      textAlign: 'left' as const,
      position: 'relative' as const,
      opacity: 1,
    },
  };

  return (
    <header
      className="sticky top-0 z-40 transition-all duration-300"
      style={{
        borderBottom: 'none',
        background: !isLanding ? 'color-mix(in srgb, var(--bg) 75%, transparent)' : 'transparent',
        backdropFilter: !isLanding ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: !isLanding ? 'blur(12px)' : 'none',
      }}
    >
      <nav className="w-full flex items-center gap-4 px-6 py-3.5 relative">
        {/* Animated fixed-position logo overlay */}
        <motion.div
          animate={isLanding ? 'landing' : 'docked'}
          variants={logoVariants}
          transition={{ duration: 0.8, ease: [0.25, 1, 0.3, 1] }}
          className="z-50 flex flex-col"
          style={{
            pointerEvents: isLanding ? 'none' : 'auto',
            width: isLanding ? '100%' : 'auto',
            maxWidth: isLanding ? '480px' : 'none',
          }}
        >
          <Link
            to="/"
            className="flex flex-col"
            style={{ alignItems: isLanding ? 'center' : 'flex-start' }}
            onClick={() => setEntered?.(false)}
          >
            <AnimatePresence>
              {isLanding && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -10 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 shadow-glow backdrop-blur-md"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%)',
                  }}
                >
                  <span className="text-3xl font-extrabold text-white" style={{ fontFamily: 'Inter, sans-serif' }}>
                    A
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.span
              layout="position"
              className="tracking-tight font-bold transition-colors"
              style={{
                fontSize: isLanding ? '2.2rem' : '1.45rem',
                letterSpacing: isLanding ? '0.4em' : 'normal',
                textTransform: isLanding ? 'uppercase' : 'none',
                color: 'var(--text)',
                marginLeft: isLanding ? '0.4em' : '0px',
                lineHeight: 1,
              }}
            >
              {isLanding ? (
                'ATLA'
              ) : (
                <>
                  At<span style={{ color: '#4F46E5' }}>la</span>
                </>
              )}
            </motion.span>
          </Link>
          {!isLanding && (
            <span
              className="hidden xl:block text-slate-400 font-medium whitespace-nowrap"
              style={{
                fontSize: '9px',
                marginTop: '2px',
                opacity: 0.75,
              }}
            >
              Precision intelligence for a complex world.
            </span>
          )}
        </motion.div>

        {showSearch && (
          <div className="ml-1 hidden max-w-[120px] lg:max-w-[170px] flex-1 md:block">
            <SearchCommand variant="nav" placeholder="Search…" />
          </div>
        )}

        {/* Centered Desktop nav pill */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden items-center gap-1 rounded-full px-2.5 py-1.5 md:flex transition-all duration-300"
          style={{
            background: 'color-mix(in srgb, var(--surface) 40%, transparent)',
            border: '1px solid var(--line)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => {
                if (l.to === '/') setEntered?.(false);
              }}
              className={({ isActive }) =>
                `relative rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${isActive ? '' : 'hover:opacity-80'
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? '#4F46E5' : 'var(--text-muted)',
              })}
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{
                        background: 'rgba(79,70,229,0.06)',
                        border: '1px solid rgba(79,70,229,0.12)',
                      }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right side controls (ThemeToggle) */}
        <div className="ml-auto hidden items-center md:flex z-10">
          <ThemeToggle />
        </div>

        {/* Mobile hamburger */}
        <div className="ml-auto flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center rounded-xl border text-sm"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--text)' }}
            aria-label="Toggle menu"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="border-t px-5 py-4 md:hidden"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="mb-3">
            <SearchCommand variant="nav" />
          </div>
          <div className="grid gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => {
                  setOpen(false);
                  if (l.to === '/') setEntered?.(false);
                }}
                className="rounded-xl px-3 py-2.5 text-sm font-medium"
                style={({ isActive }) => ({
                  background: isActive ? 'rgba(79,70,229,0.08)' : 'transparent',
                  color: isActive ? '#4F46E5' : 'var(--text-muted)',
                })}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
