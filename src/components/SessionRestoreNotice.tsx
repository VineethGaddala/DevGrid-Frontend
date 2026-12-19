import { useEffect, useState } from 'react';

interface SessionRestoreNoticeProps {
  variant?: 'fullscreen' | 'banner';
}

export default function SessionRestoreNotice({ variant = 'fullscreen' }: SessionRestoreNoticeProps) {
  const [showColdStartHint, setShowColdStartHint] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowColdStartHint(true);
    }, 4_000);
    return () => window.clearTimeout(timer);
  }, []);

  if (variant === 'banner') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-xs font-medium text-on-surface shadow-md"
      >
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
        <span>
          {showColdStartHint
            ? 'Reconnecting session — waking up server…'
            : 'Reconnecting your session…'}
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background px-4 text-center text-on-surface-variant"
    >
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
      <p className="text-sm font-medium text-heading-gray">Restoring your session…</p>
      {showColdStartHint && (
        <p className="max-w-xs text-xs text-on-surface-variant">
          Waking up the server — this can take up to a minute on first load.
        </p>
      )}
    </div>
  );
}
