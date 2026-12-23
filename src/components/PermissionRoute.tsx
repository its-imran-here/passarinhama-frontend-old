import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingIndicator from './ui/LoadingIndicator';
import SessionError from './SessionError';
import { usePermissions } from '../hooks/usePermissions';
import { getDefaultDestination } from '../utils/navigation';
import type { UserProfile } from '../redux/features/auth/authTypes';
import type {
  PermissionAction,
  PermissionActionKey,
  PermissionFeature,
} from '../redux/features/auth/permissionUtils';

interface PermissionRouteProps {
  children: React.ReactNode;
  feature?: PermissionFeature;
  action?: PermissionAction | PermissionActionKey;
  allow?: (user: UserProfile | null) => boolean;
}

const PermissionRoute: React.FC<PermissionRouteProps> = ({
  children,
  feature,
  action = 'view',
  allow,
}) => {
  const { user, hasPermission, isLoading, isError } = usePermissions();
  const location = useLocation();

  if (isLoading) return <LoadingIndicator />;
  if (isError) return <SessionError />;

  const isAllowed = allow
    ? allow(user)
    : feature
      ? hasPermission(feature, action)
      : true;

  if (!isAllowed) {
    // Client request (Marie, 17 Dec 2026): never show an "Access
    // Restricted" section to members who simply do not have a module.
    // Send them quietly to the first module they can open instead;
    // members with no module land on Home's neutral welcome state.
    const destination = getDefaultDestination(user) ?? '/';
    if (destination === location.pathname) return null;
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
};

export default PermissionRoute;
