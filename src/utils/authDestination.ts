import type { UserProfile } from '../redux/features/auth/authTypes';
import { canAccessPath, getDefaultDestination } from './navigation';

// Accept only local destinations supplied by our guards, and only when
// the user who just signed in may actually open that page. The return
// path can come from a previous account in the same browser (e.g. an
// admin logging out from /admin, then a Technicopro-only member logging
// in): restoring it would show them an "Access Restricted" section, so
// fall back to their first allowed module instead.
export function authDestination(from: unknown, user?: UserProfile | null): string {
  const location = from as { pathname?: unknown; search?: unknown; hash?: unknown } | undefined;
  if (typeof location?.pathname !== 'string' || !location.pathname.startsWith('/') || location.pathname.startsWith('//') ||
    ['/login', '/signup', '/forgot-password', '/verify-otp'].includes(location.pathname)) {
    return (user ? getDefaultDestination(user) : null) ?? '/';
  }
  if (user && !canAccessPath(user, location.pathname)) {
    return getDefaultDestination(user) ?? '/';
  }
  return location.pathname + (typeof location.search === 'string' ? location.search : '') + (typeof location.hash === 'string' ? location.hash : '');
}
