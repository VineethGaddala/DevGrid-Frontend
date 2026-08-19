import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import { getAccessToken, decodeToken } from '../utils/auth';

interface AdminRouteProps {
  children: React.ReactElement;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const location = useLocation();
  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []);

  if (!user) {
    // User not logged in
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'ADMIN') {
    // User is not an admin, redirect to home or an "unauthorized" page
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default AdminRoute;
