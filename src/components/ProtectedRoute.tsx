import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAccessToken } from '../utils/auth';
import type { RouteGuardProps } from '../types/authTypes';

const ProtectedRoute: React.FC<RouteGuardProps> = ({ children }) => {
  const token = getAccessToken();

  if (!token ) {
    // If no token or token is expired, redirect to login.
    return <Navigate to="/login" replace />;
  }

  // If token is valid, render the children components.
  return children;
};

export default ProtectedRoute;
