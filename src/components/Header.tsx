import { Link } from 'react-router-dom';
import { navItems } from '../data/navigation';
import DevGridLogo from '../assets/DevGrid Design svg .svg'
import DevGridName from '../assets/DevGrid name logo.svg'

interface HeaderProps {
  pathname: string;
}

export default function Header({ pathname }: HeaderProps) {
  return (
    <>
      {/* Top Header (Mobile and Desktop) */}
      <header className="fixed top-0 w-full bg-surface dark:bg-surface-dark shadow-sm border-b border-outline-variant dark:border-outline z-50">
        <div className="flex items-center px-gutter-mobile md:px-6 h-14 w-full justify-between max-w-container-max ">
          <Link to="/" className="flex items-center gap-1 px-2">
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
            {/* <span className="font-headline-h3 text-headline-h3 font-bold text-primary dark:text-primary-fixed-dim">
              DevGrid
            </span> */}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  pathname === item.href
                    ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden cursor-pointer hover:bg-surface-container-low transition-colors active:opacity-80">
              <span className="material-symbols-outlined text-on-surface-variant text-xl">account_circle</span>
            </div>
          </div> */}
        </div>
      </header>

      {/* Bottom Navigation (Mobile Only) */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center h-16 px-2 bg-surface dark:bg-surface-dark border-t border-outline-variant dark:border-outline shadow-md z-50 md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.href}
            className={`flex flex-col items-center justify-center w-16 transition-all active:scale-95 duration-150 group ${
              pathname === item.href ? 'text-primary' : 'text-on-surface-variant'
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