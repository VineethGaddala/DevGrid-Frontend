import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAccessToken } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const ProtectedRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const token = getAccessToken();

  if (!token) {
    // Unauthenticated visitors return to the public landing page.
    return <Navigate to="/" replace />;
  }

  // If token is valid, render the children components.
  return children;
};

export default ProtectedRoute;
