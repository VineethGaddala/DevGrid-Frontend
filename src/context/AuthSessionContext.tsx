import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  clearAuthSession,
  getAccessToken,
  hasStoredSessionToken,
  isAuthRejectionError,
  refreshAccessToken,
  useAccessToken,
} from '../utils/auth';

interface AuthSessionContextValue {
  isAuthReady: boolean;
  isRestoringSession: boolean;
  hasTransientRestoreError: boolean;
  retryRestoreSession: () => void;
}

const AuthSessionContext = createContext<AuthSessionContextValue>({
  isAuthReady: true,
  isRestoringSession: false,
  hasTransientRestoreError: false,
  retryRestoreSession: () => undefined,
});

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const token = useAccessToken();
  const [isAuthReady, setIsAuthReady] = useState<boolean>(
    () => Boolean(getAccessToken()) || !hasStoredSessionToken(),
  );
  const [refreshAttemptFailed, setRefreshAttemptFailed] = useState(false);
  const [retryCounter, setRetryCounter] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const retryRestoreSession = useCallback(() => {
    setRefreshAttemptFailed(false);
    setRetryCounter((count) => count + 1);
  }, []);

  const needsSessionRestore = !token && hasStoredSessionToken() && !refreshAttemptFailed;

  useEffect(() => {
    const onOnline = () => {
      if (refreshAttemptFailed) {
        retryRestoreSession();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [refreshAttemptFailed, retryRestoreSession]);

  useEffect(() => {
    if (token) {
      return;
    }
    if (isAuthReady && (!hasStoredSessionToken() || refreshAttemptFailed)) {
      return;
    }

    void refreshAccessToken()
      .then(() => {
        if (mountedRef.current) setRefreshAttemptFailed(false);
      })
      .catch((error: unknown) => {
        if (!mountedRef.current) return;
        if (isAuthRejectionError(error)) {
          clearAuthSession();
        } else if (!getAccessToken()) {
          setRefreshAttemptFailed(true);
        }
      })
      .finally(() => {
        if (mountedRef.current) setIsAuthReady(true);
      });
  }, [token, isAuthReady, refreshAttemptFailed, retryCounter]);

  const effectiveAuthReady = isAuthReady || Boolean(token);
  const hasTransientRestoreError = refreshAttemptFailed && !token && hasStoredSessionToken();

  return (
    <AuthSessionContext.Provider
      value={{
        isAuthReady: effectiveAuthReady,
        isRestoringSession: !effectiveAuthReady || needsSessionRestore,
        hasTransientRestoreError,
        retryRestoreSession,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuthSession = () => useContext(AuthSessionContext);
