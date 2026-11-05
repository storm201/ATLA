import { motion } from 'framer-motion';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: ErrorStateProps) {
  return (
    <div className="floating mx-auto flex max-w-lg flex-col items-center gap-4 p-12 text-center">
      {/* Phase 2 — gently pulsing error icon */}
      <motion.div
        className="grid h-14 w-14 place-items-center rounded-2xl bg-red-500/10 text-2xl"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        ⚠️
      </motion.div>
      <div>
        <h3 className="text-lg font-semibold">Couldn't load data</h3>
        <p className="mt-1 text-sm text-white/50">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-xl border border-line bg-surface-2 px-5 py-2.5 text-sm font-medium transition hover:bg-white/10"
        >
          Try again
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = '✦', title, description, action }: EmptyStateProps) {
  return (
    <div className="floating mx-auto flex max-w-lg flex-col items-center gap-4 p-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-2xl text-primary">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {description && <p className="mt-1 text-sm text-white/50">{description}</p>}
      </div>
      {action}
    </div>
  );
}
