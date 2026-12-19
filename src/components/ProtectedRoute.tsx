import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthSession } from '../context/AuthSessionContext';
import FallbackErrorPage from '../pages/FallbackErrorPage';
import SessionRestoreNotice from './SessionRestoreNotice';
import { isTokenExpired, useAccessToken, useHasAuthenticatedSession } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const ProtectedRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const { isAuthReady, isRestoringSession, isInitialRestore, hasTransientRestoreError, retryRestoreSession } = useAuthSession();
  const token = useAccessToken();
  const hasAuthenticatedSession = useHasAuthenticatedSession();

  if (!isAuthReady || isInitialRestore) {
    return <SessionRestoreNotice variant="fullscreen" />;
  }

  if (hasTransientRestoreError) {
    return (
      <FallbackErrorPage
        title="Unable to verify your session"
        message="We couldn't reach the server after refreshing the page. Try again, reload, or log in."
        onRetry={retryRestoreSession}
      />
    );
  }

  // Keep already-mounted pages intact during background re-auth (e.g. waking from sleep)
  if (isRestoringSession && hasAuthenticatedSession) {
    return (
      <>
        {children}
        <SessionRestoreNotice variant="banner" />
      </>
    );
  }

  if (isTokenExpired(token)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
