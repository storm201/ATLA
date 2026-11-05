import { Link } from 'react-router-dom';
import { PageTransition } from '@/components/layout/PageTransition';

export function NotFoundPage() {
  return (
    <PageTransition>
      <div className="floating mx-auto mt-16 flex max-w-lg flex-col items-center gap-4 p-12 text-center">
        <div className="text-6xl">🌐</div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-white/50">The page you’re looking for doesn’t exist.</p>
        <Link
          to="/"
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
        >
          Back home
        </Link>
      </div>
    </PageTransition>
  );
}
