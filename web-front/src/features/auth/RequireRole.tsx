import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '@job-tracker/shared';

import { ROUTES } from '@/app/routes';
import { AuthGateLoader } from '@/features/auth/components/AuthGateLoader';
import { useCurrentUser } from '@/features/auth/use-current-user';

/** Redirects a user short of the role instead of refusing, so a guessed URL reveals nothing. */
export function RequireRole({ role }: { role: UserRole }) {
  const { user, isLoading } = useCurrentUser();

  if (isLoading) {
    return <AuthGateLoader />;
  }

  if (user?.role !== role) {
    return <Navigate to={ROUTES.applications} replace />;
  }

  return <Outlet />;
}
