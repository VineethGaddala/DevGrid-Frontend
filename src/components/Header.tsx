import { Link, useLocation } from 'react-router-dom';
import { navItems } from '../data/navigation';
import DevGridLogo from '../assets/DevGrid Design svg .svg'
import DevGridName from '../assets/devgrid_name2_bg_null.svg'
import { getAccessToken, decodeToken } from '../utils/auth';
import { useMemo } from 'react';
import NotificationBell from './NotificationBell';

export default function Header() {
  const { pathname } = useLocation(); 

  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []);

  const isAdmin = user?.role === 'ADMIN';

  let displayNavItems = navItems.filter((item) => {
    if (item.href === '/peers') {
      return user?.role === 'STUDENT' && user.state !== 'NEW_USER';
    }
    // if (item.href === '/projects') {
    //   return user?.state !== 'NEW_USER';
    // }
    return true;
  });


  if (isAdmin) {
    // Add an Admin link to the public nav if the user is an admin
    displayNavItems = [...navItems, { label: 'Admin', href: '/admin', icon: 'admin_panel_settings' }];
  }
  

  return (
    <>
      {/* Top Header (Mobile and Desktop) */}
      <header className="fixed top-0 w-full bg-surface dark:bg-surface-dark shadow-sm border-b border-outline-variant dark:border-outline z-50">
        <div className="flex items-center px-gutter-mobile md:px-6 h-14 w-full justify-between max-w-container-max ">
          <Link to="/home" className="flex items-center gap-1 px-2">
            <img
                alt="DevGrid Logo"
                className="h-8 w-6 object-contain rounded-md"
                src={DevGridLogo}
              />
            <img
              alt="DevGrid Logo"
              className="h-8 w-24 object-contain rounded-md"
              src={DevGridName}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="flex items-center gap-2">
            <nav className="hidden md:flex items-center gap-2">
              {displayNavItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    pathname.startsWith(item.href)
                      ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <NotificationBell />
          </div>
        </div>
      </header>

      {/* Bottom Navigation (Mobile Only) */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center h-16 px-2 bg-surface dark:bg-surface-dark border-t border-outline-variant dark:border-outline shadow-md z-50 md:hidden">
        {displayNavItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`flex flex-col items-center justify-center w-16 transition-all active:scale-95 duration-150 group ${
              pathname.startsWith(item.href) ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-2xl" style={pathname === item.href ? { fontVariationSettings: "'FILL' 1" } : {}}>
              {item.icon}
            </span>
            <span className="font-label-caps text-[10px] mt-0.5">{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
