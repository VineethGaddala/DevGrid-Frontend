import React from 'react';
import { Navigate } from 'react-router-dom';
import { useMemo } from 'react';
import { getAccessToken, decodeToken } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const AdminRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const { token, user } = useMemo(() => {
    const token = getAccessToken();
    return { token, user: decodeToken(token) };
  }, []);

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
