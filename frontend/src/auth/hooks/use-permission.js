/**
 * usePermission Hook
 *
 * Permission checking hook for React components
 * Based on TanStack Query for caching and automatic refetching
 *
 * Uses flat permissions (resource:action format) without scopes.
 * Scoping is handled at the backend based on user's role and facility.
 *
 * @example
 * const { hasPermission, hasAnyPermission, permissions, isLoading } = usePermission();
 *
 * if (hasPermission('equipment:create')) {
 *   // Show create button
 * }
 *
 * if (hasAnyPermission('equipment:update', 'equipment:delete')) {
 *   // Show edit/delete buttons
 * }
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../libs/axios.js';
import { PERMISSIONS } from '../permissions.js';

/**
 * Fetch user permissions from backend
 * Uses the /auth/me endpoint which returns permissions array
 */
async function fetchUserPermissions() {
  const data = await apiClient('/auth/me');
  return data;
}

/**
 * Permission checking hook
 *
 * @returns {Object} Permission checking utilities
 * @returns {Array} permissions - Array of permission strings
 * @returns {Function} hasPermission - Check if user has a specific permission
 * @returns {Function} hasAnyPermission - Check if user has any of the specified permissions
 * @returns {Function} hasAllPermissions - Check if user has all specified permissions
 * @returns {Boolean} isLoading - Loading state
 */
export function usePermission() {
  // Don't fetch on public pages to avoid unnecessary 401 errors
  const publicPaths = ["/", "/login", "/login/central", "/login/facility"];
  const isPublicPage = publicPaths.includes(window.location.pathname);

  const { data: authData, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchUserPermissions,
    enabled: !isPublicPage, // Only fetch on protected pages
    staleTime: 5 * 60 * 1000, // 5 minutes - cache permissions
    retry: 1,
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  const permissions = authData?.user?.permissions || [];
  const roles = authData?.user?.roles || [];

  /**
   * Check if user has a specific permission
   *
   * @param {string} permissionName - Permission to check (e.g., 'equipment:create')
   * @returns {boolean} True if user has permission
   *
   * @example
   * hasPermission('equipment:create') // true if user has permission
   */
  const hasPermission = (permissionName) => {
    return permissions.includes(permissionName);
  };

  /**
   * Check if user has ANY of the specified permissions (OR logic)
   *
   * @param {...string} permissionNames - Permissions to check
   * @returns {boolean} True if user has at least one permission
   *
   * @example
   * hasAnyPermission('equipment:update', 'equipment:delete') // true if user has either
   */
  const hasAnyPermission = (...permissionNames) => {
    return permissionNames.some((perm) => hasPermission(perm));
  };

  /**
   * Check if user has ALL specified permissions (AND logic)
   *
   * @param {...string} permissionNames - Permissions to check
   * @returns {boolean} True if user has all permissions
   *
   * @example
   * hasAllPermissions('equipment:view', 'equipment:create') // true only if user has both
   */
  const hasAllPermissions = (...permissionNames) => {
    return permissionNames.every((perm) => hasPermission(perm));
  };

  /**
   * Get all user permissions
   *
   * @returns {Array} Array of permission strings
   */
  const getPermissions = () => permissions;

  /**
   * Get all user roles
   *
   * @returns {Array} Array of role names
   */
  const getRoles = () => roles;

  /**
   * Check if user has a specific role
   *
   * @param {string} roleName - Role name to check
   * @returns {boolean} True if user has role
   *
   * @example
   * hasRole('CENTRAL_ADMIN') // true if user is Central Admin
   */
  const hasRole = (roleName) => {
    return roles.includes(roleName);
  };

  return {
    permissions,
    roles,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getPermissions,
    getRoles,
    hasRole,
    isLoading,
    // Also return raw data for components that need it
    data: authData,
    user: authData?.user,
  };
}

// Re-export PERMISSIONS from permissions.js for convenience
export { PERMISSIONS };

export default usePermission;
