//src/middlewares/auth.js
import jwt from "jsonwebtoken";
import prisma from "../libs/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) throw new Error("Missing JWT_SECRET env variable");

// ตรวจ token + ดึงข้อมูล user พร้อม roles และ permissions
export async function authenticate(req, res, next) {
  const token = req.cookies.auth_token;

  if (!token) {
    res.status(401).json({ message: "Missing auth token" });
    return;
  }

  try {
    const dec = jwt.verify(token, JWT_SECRET); // { sub, roles, facilityId, iat, exp }

    // Fetch user with roles and permissions from database
    const user = await prisma.user.findUnique({
      where: { id: Number(dec.sub) },
      select: {
        id: true,
        username: true,
        fname: true,
        lname: true,
        prefixId: true,
        facilityId: true,
        positionId: true,
        isActive: true,
        prefix: {
          select: {
            id: true,
            name: true,
          },
        },
        facility: {
          select: {
            id: true,
            name: true,
            code: true,
            amphoeId: true,
            amphoe: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        // RBAC: Fetch roles and permissions
        userRole: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      res.status(403).json({ message: "บัญชีผู้ใช้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ" });
      return;
    }

    // Flatten permissions from all roles
    const permissions = user.userRole.flatMap((ur) =>
      ur.role.rolePermissions.map((rp) => rp.permission.name)
    );

    // Remove duplicates and create user object
    req.user = {
      id: user.id,
      username: user.username,
      fname: user.fname,
      lname: user.lname,
      prefixId: user.prefixId,
      prefix: user.prefix,
      facilityId: user.facilityId,
      facility: user.facility,
      positionId: user.positionId,
      // RBAC data
      permissions: Array.from(new Set(permissions)), // Unique permissions
      roles: user.userRole.map((ur) => ur.role.name), // Role names
    };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ message: "Invalid auth token" });
  }
}

// Role check - verify user has at least one of the allowed roles
export function requireRole(...allowed) {
  return (req, res, next) => {
    const userRoles = req.user?.roles || [];
    const hasRole = allowed.some(role => userRoles.includes(role));

    if (!hasRole) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }
    next();
  };
}

// Permission check - verify user has at least one of the required permissions
// This is the MAIN authorization mechanism following RBAC best practices
export function requirePermission(...requiredPermissions) {
  return (req, res, next) => {
    const userPermissions = req.user?.permissions || [];
    const hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm));

    if (!hasPermission) {
      console.error(
        `Access denied: Required permissions "${requiredPermissions.join(" or ")}", but user has [${userPermissions.join(", ")}]`
      );
      res.status(403).json({
        error: "Forbidden",
        message: "คุณไม่มีสิทธิ์เข้าถึงส่วนนี้",
        required: requiredPermissions,
      });
      return;
    }
    next();
  };
}

