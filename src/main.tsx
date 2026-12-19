// import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Outlet, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import {
  clearAuthSession,
  decodeToken,
  getAccessToken,
  hasStoredSessionToken,
  isAuthRejectionError,
  isTokenExpired,
  refreshAccessToken,
} from './utils/auth';
import { AuthSessionProvider } from './context/AuthSessionContext';
import AppErrorBoundary from './components/AppErrorBoundary';
import FallbackErrorPage, { RouteErrorFallback } from './pages/FallbackErrorPage';

import './styles/index.css';

// --- Page Components ---
import HomePage from './pages/HomePage';
import LandingPage from './pages/LandingPage';
import RolesPage from './pages/RolesPage';
import SignUpPage from './pages/SignupLogin';
import LoginPage from './pages/LoginPage';
import RoleTargetPage from './pages/RoleTargetPage';
import PathPage from './pages/PathPage';
import AdminRoute from './components/AdminRoute';
import AdminRolesPage from './pages/admin/AdminRolesPage';
import RoleFormPage from './pages/admin/RoleFormPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage'; // Import the new dashboard page
import AdminPathsPage from './pages/admin/AdminPathsPage';
import PathFormPage from './pages/admin/PathFormPage';
import AssessmentWorkspacePage from './pages/admin/AssessmentWorkspacePage';
import AdminProjectsPage from './pages/admin/AdminProjectsPage';
import ProjectFormPage from './pages/admin/ProjectFormPage';
import AdminSubmissionsPage from './pages/admin/AdminSubmissionsPage';

// --- Route Protection ---
import ProtectedRoute from './components/ProtectedRoute';
import ResourcePage from './pages/ResourcePage';
import PeersPage from './pages/PeersPage';
import NotificationsPage from './pages/NotificationsPage';
import AlumniPage from './pages/AlumniPage';
import ProfilePage from './pages/ProfilePage';
import AssessmentPage from './pages/AssessmentPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';

/**
 * Top-level layout to wrap the app with global providers (if any).
 * This is inspired by your desired structure for future scalability.
 */
export const AppLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    let timer: number | undefined;
    let active = true;

    const redirectIfProtectedRoute = () => {
      const path = window.location.pathname;
      if (path !== '/' && path !== '/login' && path !== '/signup') {
        navigate('/', { replace: true });
      }
    };

    const scheduleRefresh = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      const token = getAccessToken();
      if (!token) {
        if (hasStoredSessionToken()) {
          void refreshAccessToken()
            .then(() => { if (active) scheduleRefresh(); })
            .catch((error: unknown) => {
              if (!active) return;
              if (isAuthRejectionError(error)) {
                clearAuthSession();
                redirectIfProtectedRoute();
                return;
              }
              timer = window.setTimeout(scheduleRefresh, 15_000);
            });
        }
        return;
      }

      const payload = decodeToken(token);
      if (!payload?.exp) return;

      // Refresh one minute before expiry so active pages do not wait for a 401.
      const delay = Math.max(0, payload.exp * 1000 - Date.now() - 60_000);
      timer = window.setTimeout(() => {
        void refreshAccessToken()
          .then(() => { if (active) scheduleRefresh(); })
          .catch((error: unknown) => {
            if (!active) return;
            const currentToken = getAccessToken();
            if (isAuthRejectionError(error)) {
              clearAuthSession();
              redirectIfProtectedRoute();
              return;
            }
            // Retry on transient failures while current token is valid, or after short backoff
            // if the device just woke from sleep.
            const remainingMs = currentToken && !isTokenExpired(currentToken)
              ? Math.max(1_000, (decodeToken(currentToken)?.exp ?? 0) * 1000 - Date.now())
              : 15_000;
            timer = window.setTimeout(scheduleRefresh, Math.min(15_000, remainingMs));
          });
      }, delay);
    };

    const onTokenChanged = () => scheduleRefresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === 'devgrid_session_active') {
        scheduleRefresh();
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        scheduleRefresh();
      }
    };

    window.addEventListener('devgrid:access-token-changed', onTokenChanged);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibilityChange);
    scheduleRefresh();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('devgrid:access-token-changed', onTokenChanged);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [navigate]);

  return (
    <AuthSessionProvider>
      <Outlet />
    </AuthSessionProvider>
  );
};

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      // --- Public Routes ---
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/signup',
        element: <SignUpPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/home',
        element: <ProtectedRoute><HomePage /></ProtectedRoute>,
      },
      {
        path: '/roles',
        element: <ProtectedRoute><RolesPage /></ProtectedRoute>,
      },
      {
        path: '/roleTarget',
        element: <ProtectedRoute><RoleTargetPage /></ProtectedRoute>,
      },
      {
        path: '/path',
        element: <ProtectedRoute><PathPage /></ProtectedRoute>,
      },
      {
        path: '/projects',
        element: <ProtectedRoute><ProjectsPage /></ProtectedRoute>,
      },
      {
        path: '/path/projects/:projectId',
        element: <ProtectedRoute><ProjectDetailPage /></ProtectedRoute>,
      },
      {
        path: '/resources/:role/:nodeId',
        element: <ProtectedRoute><ResourcePage /></ProtectedRoute>,
      },
      {
        path: '/resources/:nodeId',
        element: <ProtectedRoute><ResourcePage /></ProtectedRoute>,
      },
      {
        path: '/assessments/:nodeId/:resourceId',
        element: <ProtectedRoute><AssessmentPage /></ProtectedRoute>,
      },
      {
        path: '/peers',
        element: <ProtectedRoute><PeersPage /></ProtectedRoute>,
      },
      {
        path: '/peers/alumni',
        element: <ProtectedRoute><AlumniPage /></ProtectedRoute>,
      },
      {
        path: '/notifications',
        element: <ProtectedRoute><NotificationsPage /></ProtectedRoute>,
      },
      {
        path: '/profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
      // --- Admin Routes ---
      {
        path: '/admin',
        element: <AdminRoute><Outlet /></AdminRoute>,
        children: [
          {
            index: true,
            element: <AdminDashboardPage /> 
          },
          {
            path: 'roles',
            element: <AdminRolesPage />
          },
          {
            path: 'roles/new',
            element: <RoleFormPage />
          },
          { 
            path: 'roles/:id/edit', 
            element: <RoleFormPage /> 
          },
          {
            path: 'paths',
            element: <AdminPathsPage />
          },
          {
            path: 'paths/new',
            element: <PathFormPage />
          },
          { path: 'paths/:id/edit', element: <PathFormPage /> },
          { path: 'paths/:pathId/assessments', element: <AssessmentWorkspacePage /> },
          { path: 'projects', element: <AdminProjectsPage /> },
          { path: 'projects/new', element: <ProjectFormPage /> },
          { path: 'projects/:id/edit', element: <ProjectFormPage /> },
          { path: 'projects/submissions', element: <AdminSubmissionsPage /> }
        ]
      },
      {
        path: '*',
        element: <FallbackErrorPage isNotFound />,
      },
    ],
  }]
  );

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <AppErrorBoundary>
    <RouterProvider router={router} />
  </AppErrorBoundary>,
  // </StrictMode>,
);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
