import { useLocation } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { usePermission } from '../hooks/use-permission.js';

function AuthGuard({
  children,
  requiredPermissions = [],
  requiredRoles = []
}) {
  const { permissions, roles, isLoading } = usePermission();
  const location = useLocation();

  // TanStack Query is handling auth verification via usePermission hook
  // It fetches /auth/me with 5-minute cache, eliminating duplicate calls

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#2A3F54]">
        <div className="text-white text-xl">กำลังตรวจสอบสิทธิ์...</div>
      </div>
    );
  }

  // Check role requirement FIRST (more secure than permissions)
  if (requiredRoles.length > 0) {
    // Check if user has any of the required roles (OR logic)
    const hasRole = requiredRoles.some((role) => roles.includes(role));

    if (!hasRole) {
      console.error(
        `Access denied: Required roles "${requiredRoles.join(
          " or "
        )}", but user has [${roles.join(", ")}]`
      );

      return <Navigate to={getRedirectPath(roles, location.pathname)} replace />;
    }
  }

  // Check permission requirement
  if (requiredPermissions.length > 0) {
    // Check if user has any of the required permissions (OR logic)
    const hasPermission = requiredPermissions.some((perm) =>
      permissions.includes(perm)
    );

    if (!hasPermission) {
      console.error(
        `Access denied: Required permissions "${requiredPermissions.join(
          " or "
        )}", but user has [${permissions.join(", ")}]`
      );

      return <Navigate to={getRedirectPath(roles, location.pathname)} replace />;
    }
  }

  return children;
}

/**
 * Get redirect path based on user roles
 * Prevents infinite loop by checking if we're already on the target dashboard
 *
 * @param {Array<string>} roles - Array of role names
 * @param {string} currentPath - Current route path
 * @returns {string} Redirect path
 */
function getRedirectPath(roles, currentPath) {
  // Role to route mapping
  const dashboardRoutes = {
    "CENTRAL_ADMIN": "/central/admin",
    "FACILITY_ADMIN": "/facility/admin",
    "FACILITY_STAFF": "/facility/staff",
  };

  // Find first matching role
  for (const role of roles) {
    if (dashboardRoutes[role]) {
      // If we're already on the dashboard route, go to login instead
      // This prevents infinite loop
      if (currentPath === dashboardRoutes[role]) {
        return "/";
      }
      return dashboardRoutes[role];
    }
  }

  // No matching role - go to login
  return "/";
}

export default AuthGuard;
