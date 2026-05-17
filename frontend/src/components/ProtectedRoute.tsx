import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<RoleGuardProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();

  // Show a loading indicator or null while authentication state is being loaded
  if (isLoading) {
    return <div>Loading authentication...</div>; // Or a more sophisticated spinner
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Determine the default dashboard path based on the user's role
  let defaultDashboardPath = '/dashboard';
  switch (user.role) {
    case UserRole.ADMIN:
      defaultDashboardPath = '/admin';
      break;
    case UserRole.RESPONDER:
      defaultDashboardPath = '/responds';
      break;
    default:
      defaultDashboardPath = '/dashboard';
  }

  // If allowedRoles are specified, check if the user's role is included
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If the user's role is not allowed for this route, redirect them to their default dashboard
    return <Navigate to={defaultDashboardPath} replace />;
  }

  // If authenticated and role is allowed (or no specific roles required), render children
  return <>{children}</>;
};
