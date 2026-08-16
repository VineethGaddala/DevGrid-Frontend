// import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  useLocation,
} from 'react-router-dom';

import './styles/index.css';
import Home from './pages/Home';
import RolesPage from './pages/RolesPage';
import Header from './components/Header';
import SignUpPage from './pages/Signup';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import RoleTargetPage from './pages/RoleTargetPage';

export const AppLayout = () => {
  const location = useLocation();
  return (
    <>
      <Header pathname={location.pathname} />
      <Outlet />
    </>
  );
};

const router = createBrowserRouter([
  {
    // Wrap all routes in the ProtectedRoute to enforce auth logic
    element: (
      <ProtectedRoute>
        <Outlet />
      </ProtectedRoute>
    ),
    children: [
      {
        // Routes with the main AppLayout (Header, etc.)
        element: <AppLayout />,
        children: [
          {
            path: '/home',
            element: <Home />,
          },
          {
            path: '/roles',
            element: <RolesPage />,
          },
          {
            path: '/roleTarget',
            element: <RoleTargetPage />,
          },
        ],
      },
      // Standalone routes (no main layout)
      { path: '/', element: <Home /> },
      { path: '/signup', element: <SignUpPage /> },
      { path: '/login', element: <LoginPage /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
    <RouterProvider router={router} />
  // </StrictMode>,
);
