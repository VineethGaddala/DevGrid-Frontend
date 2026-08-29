interface PathProgressTrackerProps {
  pathTitle: string;
  completionPercentage: number;
  onOpenPath?: () => void;
  isOpening?: boolean;
}

export default function PathProgressTracker({
  pathTitle,
  completionPercentage,
  onOpenPath,
  isOpening = false,
}: PathProgressTrackerProps) {
  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#1f6ae5] px-5 py-6 text-on-primary shadow-lg sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Your learning journey</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{pathTitle}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">Take one focused step at a time. Each completed lesson unlocks the next part of your path.</p>
          {onOpenPath && (
            <button
              type="button"
              onClick={onOpenPath}
              disabled={isOpening}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-transform hover:scale-[1.02] disabled:cursor-wait disabled:opacity-75"
            >
              {isOpening ? 'Opening path...' : 'Learning Path'}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          )}
        </div>
        <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm sm:min-w-36">
          <p className="text-2xl font-bold">{completionPercentage}%</p>
          <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Complete</p>
        </div>
      </div>
      <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/20">
        <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${completionPercentage}%` }} />
      </div>
    </section>
  );
}
