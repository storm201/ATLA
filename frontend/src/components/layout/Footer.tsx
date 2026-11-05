export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-white/40 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="font-bold tracking-tight text-sm">
            At<span className="text-primary">la</span> — Country intelligence
          </span>
        </div>
        <p className="text-center text-xs text-white/30">
          Data from REST Countries &amp; World Bank. Figures show the latest reported year.
        </p>
      </div>
    </footer>
  );
}
