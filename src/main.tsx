// import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';

import './styles/index.css';

// --- Page Components ---
import HomePage from './pages/HomePage';
import RolesPage from './pages/RolesPage';
import SignUpPage from './pages/SignupLogin';
import LoginPage from './pages/LoginPage';
import RoleTargetPage from './pages/RoleTargetPage';
import PathPage from './pages/PathPage';

// --- Route Protection ---
import ProtectedRoute from './components/ProtectedRoute';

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
        element: <LoginPage />, // Public landing page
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
    ],
  }]
  );

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <RouterProvider router={router} />
  // </StrictMode>,
);
