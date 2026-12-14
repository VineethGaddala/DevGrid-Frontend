import React, { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthSession } from '../context/AuthSessionContext';
import FallbackErrorPage from '../pages/FallbackErrorPage';
import { decodeToken, useAccessToken } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const AdminRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const { isAuthReady, isRestoringSession, hasTransientRestoreError, retryRestoreSession } = useAuthSession();
  const token = useAccessToken();
  const user = useMemo(() => decodeToken(token), [token]);

  if (!isAuthReady || isRestoringSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-surface-variant text-sm">
        Restoring your session…
      </div>
    );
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

  if (!user || !token) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== 'ADMIN') {
    // User is not an admin, redirect to home or an "unauthorized" page
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default AdminRoute;
