// src/controllers/auth.js
import jwt from "jsonwebtoken";
import prisma from "../libs/prisma.js";
import { verifyPassword } from "../libs/password.js";

// --- Configuration ---
const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_TTL = "1d"; // JWT token lifetime
const COOKIE_LIFETIME_MS = 1000 * 60 * 60 * 24; // 1 day (must match TOKEN_TTL)

// --- Cookie Helpers ---
function setAuthCookie(res, token) {
  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_LIFETIME_MS,
  });
}

function clearAuthCookie(res) {
  res.clearCookie("auth_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

// --- Controllers ---

export async function login(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        password: true,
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
        position: {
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

    if (!user) {
      return res.status(401).json({ message: "Invalid username or password", code: "INVALID_CREDENTIALS" });
    }

    // Check if user account is active
    if (!user.isActive) {
      return res.status(401).json({ message: "บัญชีผู้ใช้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ", code: "ACCOUNT_DISABLED" });
    }

    const validPassword = await verifyPassword(user.password, password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid username or password", code: "INVALID_CREDENTIALS" });
    }

    // Get role names for JWT
    const roleNames = user.userRole.map((ur) => ur.role.name);

    // Create JWT with facilityId
    const token = jwt.sign(
      {
        sub: user.id,
        roles: roleNames,
        facilityId: user.facilityId,
      },
      JWT_SECRET,
      {
        expiresIn: TOKEN_TTL,
      }
    );

    setAuthCookie(res, token);
    console.log("Login Success:", user.username);

    // Flatten permissions from all roles
    const permissions = user.userRole.flatMap((ur) =>
      ur.role.rolePermissions.map((rp) => rp.permission.name)
    );

    return res.json({
      user: {
        id: user.id,
        username: user.username,
        fname: user.fname,
        lname: user.lname,
        prefixId: user.prefixId,
        prefix: user.prefix,
        facilityId: user.facilityId,
        facility: user.facility,
        position: user.position,
        // RBAC data
        permissions: Array.from(new Set(permissions)), // Unique permissions
        roles: roleNames, // Role names
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed" });
  }
}

export async function logout(req, res) {
  try {
    const token = req.cookies.auth_token;

    if (!token) {
      return res.status(400).json({ message: "Not logged in" });
    }

    clearAuthCookie(res);
    return res.json({ ok: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: "Logout failed" });
  }
}

export async function getMe(req, res) {
  try {
    // req.user is populated by authenticate middleware
    // It now contains: { id, username, fname, lname, role, facilityId, permissions, roles }
    const user = req.user;

    // Query additional user data (facility and position details)
    const userDetails = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        prefixId: true,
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
            amphoe: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        position: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!userDetails) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      user: {
        id: user.id,
        username: user.username,
        fname: user.fname,
        lname: user.lname,
        prefixId: userDetails.prefixId,
        prefix: userDetails.prefix,
        role: user.role, // Legacy - keep during migration
        facilityId: user.facilityId,
        facility: userDetails.facility,
        position: userDetails.position,
        // NEW: RBAC data
        permissions: user.permissions || [],
        roles: user.roles || [],
      },
    });
  } catch (error) {
    console.error("getMe error:", error);
    return res.status(500).json({ message: "Failed to get user info" });
  }
}
