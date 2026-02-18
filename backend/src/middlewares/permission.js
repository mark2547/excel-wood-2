export function requirePermission(...requiredPermissions) {
  return async (req, res, next) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        message: "Authentication required",
        error: "No user found in request",
      });
    }

    try {
      // Permissions should already be in req.user from authenticate middleware
      const userPermissions = new Set(user.permissions || []);

      // Check if user has any of the required permissions (OR logic)
      const hasPermission = requiredPermissions.some((perm) =>
        userPermissions.has(perm)
      );

      if (!hasPermission) {
        console.log(
          `🚫 Permission denied: User ${user.id} (${user.username}) lacks [${requiredPermissions.join(", ")}]`
        );
        console.log(`   User permissions: [${Array.from(userPermissions).join(", ")}]`);

        return res.status(403).json({
          message: "Forbidden - You don't have permission to perform this action",
          required: requiredPermissions,
        });
      }

      // Permission granted - attach permissions to request for potential use in controllers
      req.userPermissions = Array.from(userPermissions);
      next();
    } catch (error) {
      console.error("Permission check error:", error);
      return res.status(500).json({
        message: "Permission check failed",
        error: error.message,
      });
    }
  };
}

export function requireAllPermissions(...requiredPermissions) {
  return async (req, res, next) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        message: "Authentication required",
        error: "No user found in request",
      });
    }

    try {
      const userPermissions = new Set(user.permissions || []);

      // Check if user has ALL required permissions (AND logic)
      const hasAllPermissions = requiredPermissions.every((perm) =>
        userPermissions.has(perm)
      );

      if (!hasAllPermissions) {
        const missing = requiredPermissions.filter(
          (perm) => !userPermissions.has(perm)
        );

        console.log(
          `🚫 Permission denied: User ${user.id} (${user.username}) missing [${missing.join(", ")}]`
        );

        return res.status(403).json({
          message: "Forbidden - You don't have all required permissions",
          required: requiredPermissions,
          missing,
        });
      }

      req.userPermissions = Array.from(userPermissions);
      next();
    } catch (error) {
      console.error("Permission check error:", error);
      return res.status(500).json({
        message: "Permission check failed",
        error: error.message,
      });
    }
  };
}


export function hasPermission(user, permissionName) {
  if (!user || !user.permissions) return false;

  return user.permissions.includes(permissionName);
}

export function applyFacilityScope(user, whereClause) {
  if (!user || !user.roles) return whereClause;

  // Check if user is Central Admin (no scoping needed)
  const isCentralAdmin = user.roles.includes('CENTRAL_ADMIN');
  if (isCentralAdmin) {
    return whereClause;
  }

  // For Facility Admin and Facility Staff, scope to their facility
  const isFacilityRole = user.roles.some(role =>
    role === 'FACILITY_ADMIN' || role === 'FACILITY_STAFF'
  );

  if (isFacilityRole) {
    if (!user.facilityId) {
      throw new Error(
        'User must belong to a facility for this operation'
      );
    }
    whereClause.facilityId = user.facilityId;
  }

  return whereClause;
}
