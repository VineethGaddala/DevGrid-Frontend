import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAccessToken, isTokenExpired } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const ProtectedRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const token = getAccessToken();
  if (isTokenExpired(token)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
