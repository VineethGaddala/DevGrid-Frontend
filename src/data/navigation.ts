export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export const navItems: NavItem[] = [
  {
    label: 'Home',
    href: '/home',
    icon: 'home',
  },
  // {
  //   label: 'Roles',
  //   href: '/roles',
  //   icon: 'work',
  // },
  {
    label: 'Path',
    href: '/path',
    icon: 'map',
  },
  {
    label: 'Peers',
    href: '/peers',
    icon: 'groups',
  },
  // {
  //   label: 'Resources',
  //   href: '/resources',
  //   icon: 'video_library',
  // },
  {
    label: 'Profile',
    href: '/profile',
    icon: 'person',
  },
];
