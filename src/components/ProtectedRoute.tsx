import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAccessToken, isTokenExpired } from '../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * A component to protect routes based on authentication status.
 *
 * - If a user is authenticated (has a token):
 *   - It redirects them from public-only pages ('/login', '/signup') to '/home'.
 *   - It allows access to any other page.
 *
 * - If a user is not authenticated (no token):
 *   - It allows access only to public pages ('/login', '/signup', '/').
 *   - It redirects them from any protected page to '/login'.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const token = getAccessToken();
  const isAuth = token && !isTokenExpired(token);
  const location = useLocation();

  const publicOnlyPaths = ['/login', '/signup'];
  const isPublicOnlyPath = publicOnlyPaths.includes(location.pathname);
  const isRootPath = location.pathname === '/';

  if (isAuth) {
    // If logged in, redirect from public-only pages or root to the home page
    if (isPublicOnlyPath || isRootPath) {
      return <Navigate to="/home" replace />;
    }
  } else if (!isPublicOnlyPath) {
    // If not logged in and trying to access a protected page, redirect to login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Otherwise, render the requested component
  return <>{children}</>;
};

export default ProtectedRoute;