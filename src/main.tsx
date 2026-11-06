// import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';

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

// --- Route Protection ---
import ProtectedRoute from './components/ProtectedRoute';
import ResourcePage from './pages/ResourcePage';
import PeersPage from './pages/PeersPage';
import NotificationsPage from './pages/NotificationsPage';
import AlumniPage from './pages/AlumniPage';
import ProfilePage from './pages/ProfilePage';
import AssessmentPage from './pages/AssessmentPage';

/**
 * Top-level layout to wrap the app with global providers (if any).
 * This is inspired by your desired structure for future scalability.
 */
export const AppLayout = () => {
  return (
    <Outlet />
  );
};

const router = createBrowserRouter([
  {
    element: <AppLayout />,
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
          { path: 'paths/:pathId/assessments', element: <AssessmentWorkspacePage /> }
        ]
      }
    ],
  }]
  );

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <RouterProvider router={router} />
  // </StrictMode>,
);
