import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  getAccessToken,
  hasStoredSessionToken,
  isAuthRejectionError,
  refreshAccessToken,
  setAccessToken,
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
  const [isAuthReady, setIsAuthReady] = useState<boolean>(() => Boolean(getAccessToken()));
  const [refreshAttemptFailed, setRefreshAttemptFailed] = useState(false);
  const [retryCounter, setRetryCounter] = useState(0);

  const retryRestoreSession = useCallback(() => {
    setRefreshAttemptFailed(false);
    setRetryCounter((count) => count + 1);
  }, []);

  const needsSessionRestore = !token && hasStoredSessionToken() && !refreshAttemptFailed;

  useEffect(() => {
    if (token) {
      return;
    }
    if (isAuthReady && (!hasStoredSessionToken() || refreshAttemptFailed)) {
      return;
    }

    let active = true;
    void refreshAccessToken()
      .then(() => {
        if (active) setRefreshAttemptFailed(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (isAuthRejectionError(error)) {
          setAccessToken(null);
        } else {
          setRefreshAttemptFailed(true);
        }
      })
      .finally(() => {
        if (active) setIsAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, [token, isAuthReady, refreshAttemptFailed, retryCounter]);

  const hasTransientRestoreError = refreshAttemptFailed && !token && hasStoredSessionToken();

  return (
    <AuthSessionContext.Provider
      value={{
        isAuthReady,
        isRestoringSession: !isAuthReady || needsSessionRestore,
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
