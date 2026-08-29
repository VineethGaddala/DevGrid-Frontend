import React from 'react';
import { Navigate } from 'react-router-dom';
import { useMemo } from 'react';
import { getAccessToken, decodeToken } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const AdminRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []);

  if (!user) {
    // Unauthenticated visitors return to the public landing page.
    return <Navigate to="/" replace />;
  }

  if (user.role !== 'ADMIN') {
    // User is not an admin, redirect to home or an "unauthorized" page
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default AdminRoute;
