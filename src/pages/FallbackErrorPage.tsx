import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { getAccessToken } from '../utils/auth';

interface FallbackErrorPageProps {
  isNotFound?: boolean;
  error?: unknown;
  onRetry?: () => void;
  title?: string;
  message?: string;
}

export default function FallbackErrorPage({
  isNotFound = false,
  error,
  onRetry,
  title: customTitle,
  message: customMessage,
}: FallbackErrorPageProps) {
  const routeResponse = isRouteErrorResponse(error) ? error : null;
  const notFound = isNotFound || routeResponse?.status === 404;

  const isSignedIn = Boolean(getAccessToken());
  const homeHref = isSignedIn ? '/home' : '/';

  const heading = customTitle ?? (notFound ? 'Page not found' : 'Something went wrong');
  const description =
    customMessage ??
    (notFound
      ? 'The page you are looking for does not exist or may have been moved.'
      : routeResponse?.statusText
        ? `We ran into an unexpected problem (${routeResponse.status} ${routeResponse.statusText}).`
        : 'An unexpected error occurred while loading this page. You can try again, reload, or return home.');

  const handleReload = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center px-4 py-12 font-body">
      <div className="w-full max-w-md rounded-3xl border border-outline-variant bg-surface-container-lowest p-7 sm:p-8 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-error-container/70 text-error">
          <span className="material-symbols-outlined text-3xl" aria-hidden="true">
            {notFound ? 'search_off' : 'error_outline'}
          </span>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
          {notFound ? '404 · Not Found' : 'Unexpected Error'}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-heading-gray">{heading}</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-on-surface-variant">{description}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          {!notFound && (
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">refresh</span>
              {onRetry ? 'Try again' : 'Reload page'}
            </button>
          )}

          <a
            href={homeHref}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              notFound
                ? 'bg-primary text-on-primary shadow-sm hover:bg-primary-container'
                : 'border border-outline-variant bg-surface text-heading-gray hover:bg-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">home</span>
            {isSignedIn ? 'Go to Dashboard' : 'Go to Home'}
          </a>

          <div className="mt-1 flex items-center justify-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="font-medium text-on-surface-variant hover:text-heading-gray cursor-pointer"
            >
              Go back
            </button>
            <span className="text-outline-variant" aria-hidden="true">·</span>
            <a href="/login" className="font-medium text-primary hover:underline">
              Log in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RouteErrorFallback() {
  const error = useRouteError();
  return <FallbackErrorPage error={error} />;
}
