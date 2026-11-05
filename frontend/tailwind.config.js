/** @type {import('tailwindcss').Config} */
export default {
  // Class-based theming — .light (default) or .dark on <html>.
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme-aware tokens driven by CSS variables (see index.css).
        base:       'var(--bg)',
        surface:    'var(--surface)',
        'surface-2':'var(--surface-2)',
        line:       'var(--line)',
        content:    'var(--text)',
        // Single sophisticated accent palette — Deep Indigo + Forest Teal
        primary:    '#4F46E5',   // Deep Indigo
        accent:     '#0D9488',   // Forest Teal
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        serif: [
          'DM Serif Display',
          'Georgia',
          'Times New Roman',
          'serif',
        ],
      },
      boxShadow: {
        soft:  'var(--shadow-soft)',
        float: 'var(--shadow-float)',
        card:  'var(--shadow-card)',
        // Indigo glow — used on accent tiles and CTA buttons
        glow:  '0 0 0 1px rgba(79,70,229,0.2), 0 8px 40px -8px rgba(79,70,229,0.35)',
        // Teal glow variant
        'glow-teal': '0 0 0 1px rgba(13,148,136,0.2), 0 8px 40px -8px rgba(13,148,136,0.35)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      backgroundImage: {
        'grid-fade':
          'radial-gradient(circle at 50% 0%, rgba(79,70,229,0.08), transparent 60%)',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
