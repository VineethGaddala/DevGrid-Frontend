export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export const navItems: NavItem[] = [
  {
    label: 'Home',
    href: '/',
    icon: 'home',
  },
  {
    label: 'Roles',
    href: '/roles',
    icon: 'work',
  },
  {
    label: 'Resources',
    href: '/resources',
    icon: 'video_library',
  },
  {
    label: 'Path',
    href: '/path',
    icon: 'map',
  },
  {
    label: 'Profile',
    href: '/profile',
    icon: 'person',
  },
];