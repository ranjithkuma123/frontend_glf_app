import type { RouteDefinition, TabId } from '../types/foundation.ts';

/**
 * Complete route definitions for all six foundation screens.
 * BottomNavigation independently controls which tabs are shown in the tab bar.
 */
export const APP_ROUTES: readonly RouteDefinition[] = [
  {
    id: 'home',
    path: '/home',
    label: 'Home',
    screenTitle: 'Give Laurels',
    subtitle: 'Honoring Excellence, Inspiring Future.',
  },
  {
    id: 'programs',
    path: '/programs',
    label: 'Programs',
    screenTitle: 'Our Programs',
    subtitle: 'Explore our educational initiatives and opportunities.',
  },
  {
    id: 'events',
    path: '/events',
    label: 'Events',
    screenTitle: 'Events',
    subtitle: 'Discover. Participate. Celebrate.',
  },
  {
    id: 'updates',
    path: '/updates',
    label: 'Updates',
    screenTitle: 'Updates',
    subtitle: 'Stay informed. Stay connected.',
  },
  {
    id: 'impact',
    path: '/impact',
    label: 'Impact',
    screenTitle: 'Our Impact',
    subtitle: 'Making a Difference, Together',
  },
  {
    id: 'csr',
    path: '/csr',
    label: 'CSR',
    screenTitle: 'CSR Sponsorship',
    subtitle: 'Partner With Us. Create Lasting Impact.',
  },
] as const;

export const ROUTE_MAP: Record<TabId, RouteDefinition> = APP_ROUTES.reduce(
  (acc, route) => {
    acc[route.id] = route;
    return acc;
  },
  {} as Record<TabId, RouteDefinition>,
);

export function resolveTabFromLocation(pathname: string, hash: string): TabId {
  const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase();
  const cleanPath = pathname.replace(/^\/+/, '').trim().toLowerCase();
  const candidate = (cleanHash || cleanPath).split('/')[0];

  const match = APP_ROUTES.find((route) => route.id === candidate);
  return match ? match.id : 'home';
}
