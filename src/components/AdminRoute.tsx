import React, { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthSession } from '../context/AuthSessionContext';
import FallbackErrorPage from '../pages/FallbackErrorPage';
import SessionRestoreNotice from './SessionRestoreNotice';
import { decodeToken, useAccessToken, useLastKnownRole } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const AdminRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const { isAuthReady, isRestoringSession, isInitialRestore, hasTransientRestoreError, retryRestoreSession } = useAuthSession();
  const token = useAccessToken();
  const lastKnownRole = useLastKnownRole();
  const user = useMemo(() => decodeToken(token), [token]);

  if (!isAuthReady || isInitialRestore || (isRestoringSession && lastKnownRole !== 'ADMIN')) {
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

  if (isRestoringSession && lastKnownRole === 'ADMIN') {
    return (
      <>
        {children}
        <SessionRestoreNotice variant="banner" />
      </>
    );
  }

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ADMIN') {
    // User is not an admin, redirect to home
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default AdminRoute;
