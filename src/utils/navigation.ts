import type { UserProfile } from '../redux/features/auth/authTypes';
import { canAccessAdminPanel, canAccessFeature, isActiveUser, type PermissionFeature } from '../redux/features/auth/permissionUtils';

export const HOME_CONTENT_FEATURES: readonly PermissionFeature[] = ['forum', 'event', 'training', 'article'];

// Sidebar order also defines the authenticated landing destination.
export const NAVIGATION_ITEMS = [
  { path: '/', label: 'common.home', icon: 'Home' },
  { path: '/agenda', label: 'common.agenda', icon: 'Calendar', feature: 'event' },
  { path: '/articles', label: 'common.articles', icon: 'FileText', feature: 'article' },
  { path: '/forums', label: 'common.forums', icon: 'MessageSquare', feature: 'forum' },
  { path: '/trainings', label: 'common.training', icon: 'BookOpen', feature: 'training' },
  { path: '/technicopro', label: 'common.technicopro', icon: 'Wrench', feature: 'technicopro' },
  { path: '/documents', label: 'common.documents', icon: 'FolderOpen', feature: 'document' },
  { path: '/directory', label: 'common.members', icon: 'Users', feature: 'user' },
  { path: '/admin', label: 'common.administration', icon: 'Settings' },
] as const;

export const canViewHome = (user: UserProfile | null | undefined): boolean =>
  HOME_CONTENT_FEATURES.some(feature => canAccessFeature(user, feature));

export const getVisibleNavigation = (user: UserProfile | null | undefined) =>
  NAVIGATION_ITEMS.filter(item => item.path === '/' ? canViewHome(user)
    : 'feature' in item ? canAccessFeature(user, item.feature) : canAccessAdminPanel(user));

export const getDefaultDestination = (user: UserProfile | null | undefined): string | null =>
  getVisibleNavigation(user)[0]?.path ?? null;

// Route prefix -> permission feature, mirroring src/routes/index.tsx.
const MODULE_PATH_FEATURES: ReadonlyArray<readonly [string, PermissionFeature]> = [
  ['/agenda', 'event'],
  ['/events', 'event'],
  ['/articles', 'article'],
  ['/forums', 'forum'],
  ['/trainings', 'training'],
  ['/technicopro', 'technicopro'],
  ['/documents', 'document'],
  ['/directory', 'user'],
];

// Whether this user may open a path at all. Used to validate the
// post-login return destination: after an account switch in the same
// browser, the previous user's page (e.g. /admin) must not be restored
// for a member who has no access to it.
export const canAccessPath = (user: UserProfile | null | undefined, pathname: string): boolean => {
  if (!isActiveUser(user)) return false;
  if (pathname === '/') return canViewHome(user);
  if (pathname === '/search' || pathname === '/profile') return true;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return canAccessAdminPanel(user);
  const modulePath = MODULE_PATH_FEATURES.find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return modulePath ? canAccessFeature(user, modulePath[1]) : false;
};
