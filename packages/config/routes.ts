/**
 * SINGLE SOURCE OF TRUTH FOR ROUTES AND NAVIGATION
 *
 * This file defines all routes, role-based navigation items, and enforces redirects.
 * All routing logic should derive from this configuration to ensure consistency.
 */

export type UserRole = 'customer' | 'provider' | 'admin';

export interface RouteConfig {
  path: string;
  title: string;
  icon?: string;
  roles: UserRole[];
}

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  roles: UserRole[];
}

/**
 * ALL ROUTES IN THE APPLICATION
 */
export const ROUTES = {
  // Public routes
  home: '/',
  signIn: '/auth/sign-in',
  signUp: '/auth/sign-up',

  // Customer routes (prefixed with /app)
  customer: {
    home: '/app',
    request: '/app/request',
    jobs: '/app/jobs',
    jobDetail: (id: string) => `/app/jobs/${id}`,
    profile: '/app/profile',
    settings: '/app/settings',
  },

  // Provider routes (prefixed with /pro)
  provider: {
    home: '/pro',
    offers: '/pro/offers',
    jobs: '/pro/jobs',
    jobDetail: (id: string) => `/pro/jobs/${id}`,
    earnings: '/pro/earnings',
    profile: '/pro/profile',
    settings: '/pro/settings',
  },

  // Admin routes (prefixed with /admin)
  admin: {
    home: '/admin',
    providers: '/admin/providers',
    jobs: '/admin/jobs',
    services: '/admin/services',
    cities: '/admin/cities',
    config: '/admin/config',
  },
} as const;

/**
 * ROLE-BASED NAVIGATION ITEMS
 * These are shown in the main navigation sidebar/header based on user role
 */
export const NAV_ITEMS: NavItem[] = [
  // Customer navigation
  {
    label: 'Tableau de bord',
    href: ROUTES.customer.home,
    roles: ['customer'],
  },
  {
    label: 'Mes demandes',
    href: ROUTES.customer.jobs,
    roles: ['customer'],
  },
  {
    label: 'Profil',
    href: ROUTES.customer.profile,
    roles: ['customer'],
  },
  {
    label: 'Paramètres',
    href: ROUTES.customer.settings,
    roles: ['customer'],
  },

  // Provider navigation
  {
    label: 'Tableau de bord',
    href: ROUTES.provider.home,
    roles: ['provider'],
  },
  {
    label: 'Offres',
    href: ROUTES.provider.offers,
    roles: ['provider'],
  },
  {
    label: 'Mes missions',
    href: ROUTES.provider.jobs,
    roles: ['provider'],
  },
  {
    label: 'Revenus',
    href: ROUTES.provider.earnings,
    roles: ['provider'],
  },
  {
    label: 'Profil',
    href: ROUTES.provider.profile,
    roles: ['provider'],
  },

  // Admin navigation
  {
    label: 'Vue d\'ensemble',
    href: ROUTES.admin.home,
    roles: ['admin'],
  },
  {
    label: 'Prestataires',
    href: ROUTES.admin.providers,
    roles: ['admin'],
  },
  {
    label: 'Missions',
    href: ROUTES.admin.jobs,
    roles: ['admin'],
  },
  {
    label: 'Services',
    href: ROUTES.admin.services,
    roles: ['admin'],
  },
  {
    label: 'Villes',
    href: ROUTES.admin.cities,
    roles: ['admin'],
  },
  {
    label: 'Configuration',
    href: ROUTES.admin.config,
    roles: ['admin'],
  },
];

/**
 * REDIRECT RULES BY ROLE
 * Defines where each role should be redirected after login
 */
export const REDIRECT_BY_ROLE: Record<UserRole, string> = {
  customer: ROUTES.customer.home,
  provider: ROUTES.provider.home,
  admin: ROUTES.admin.home,
};

/**
 * ROLE-SPECIFIC ROUTE PREFIXES
 * Used to enforce that users cannot access routes outside their role
 */
export const ROUTE_PREFIX_BY_ROLE: Record<UserRole, string[]> = {
  customer: ['/app', '/auth'],
  provider: ['/pro', '/auth'],
  admin: ['/admin', '/auth'],
};

/**
 * Utility function to get navigation items for a specific role
 */
export function getNavItemsForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

/**
 * Utility function to check if a path is accessible by a role
 */
export function isPathAccessible(path: string, role: UserRole): boolean {
  const allowedPrefixes = ROUTE_PREFIX_BY_ROLE[role];
  return allowedPrefixes.some((prefix) => path.startsWith(prefix));
}

/**
 * Utility function to get the appropriate redirect path for a role
 */
export function getRedirectPath(role: UserRole): string {
  return REDIRECT_BY_ROLE[role];
}

/**
 * REDIRECT FLOW DIAGRAM:
 *
 * User attempts to visit a route:
 *   ↓
 * Is user authenticated?
 *   NO → Redirect to /auth/sign-in
 *   YES → Check user role
 *     ↓
 *   Is the path accessible for this role?
 *     NO → Redirect to role's default home:
 *       - customer → /app
 *       - provider → /pro
 *       - admin → /admin
 *     YES → Allow access
 *
 * Examples:
 * - Provider visits /app → redirected to /pro
 * - Customer visits /admin → redirected to /app
 * - Admin visits /pro → redirected to /admin
 * - Unauthenticated visits /app → redirected to /auth/sign-in
 * - Customer visits /app/jobs → allowed
 * - Provider visits /pro/offers → allowed
 * - Admin visits /admin/providers → allowed
 */
