// prisma/seed-rbac.js
// RBAC Seeding Script - Creates roles and permissions for the medical equipment management system
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS } from "../../src/constants/permissions.js";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

/**
 * Role and Permission Configuration
 * Maps roles to their respective permissions
 */
const ROLES_AND_PERMISSIONS = {
  "CENTRAL_ADMIN": {
    description: "ผู้ดูแลระบบระดับกลาง - เข้าถึงได้ทุกหน่วยบริการ",
    permissions: [
      // Facility Management
      PERMISSIONS.FACILITY_VIEW,
      PERMISSIONS.FACILITY_CREATE,
      PERMISSIONS.FACILITY_UPDATE,

      // Facility Admin Management
      PERMISSIONS.FACILITY_ADMIN_VIEW,
      PERMISSIONS.FACILITY_ADMIN_CREATE,
      PERMISSIONS.FACILITY_ADMIN_UPDATE,

      // Facility Staff Management
      PERMISSIONS.FACILITY_STAFF_VIEW,
      PERMISSIONS.FACILITY_STAFF_CREATE,
      PERMISSIONS.FACILITY_STAFF_UPDATE,

      // Equipment Management
      PERMISSIONS.EQUIPMENT_VIEW,
      PERMISSIONS.EQUIPMENT_CREATE,
      PERMISSIONS.EQUIPMENT_UPDATE,

      // Equipment Category/Type Management
      PERMISSIONS.EQUIPMENT_CATEGORY_VIEW,
      PERMISSIONS.EQUIPMENT_CATEGORY_CREATE,
      PERMISSIONS.EQUIPMENT_CATEGORY_UPDATE,

      // Equipment Type Management
      PERMISSIONS.EQUIPMENT_TYPE_VIEW,
      PERMISSIONS.EQUIPMENT_TYPE_CREATE,
      PERMISSIONS.EQUIPMENT_TYPE_UPDATE,

      // Material Management
      PERMISSIONS.MATERIAL_VIEW,
      PERMISSIONS.MATERIAL_CREATE,
      PERMISSIONS.MATERIAL_UPDATE,

      // Fiscal Year Management
      PERMISSIONS.FISCAL_YEAR_VIEW,
      PERMISSIONS.FISCAL_YEAR_CREATE,
      PERMISSIONS.FISCAL_YEAR_UPDATE,

      // Fiscal Year Equipment Category Assignments
      PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_VIEW,
      PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_CREATE,
      PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_UPDATE,
      PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_DELETE,

      // Fiscal Year Material Assignments
      PERMISSIONS.FISCAL_YEAR_MATERIAL_VIEW,
      PERMISSIONS.FISCAL_YEAR_MATERIAL_CREATE,
      PERMISSIONS.FISCAL_YEAR_MATERIAL_UPDATE,
      PERMISSIONS.FISCAL_YEAR_MATERIAL_DELETE,

      // Survey Management
      PERMISSIONS.SURVEY_VIEW,
      PERMISSIONS.SURVEY_CREATE,
      PERMISSIONS.SURVEY_UPDATE,
      PERMISSIONS.SURVEY_DELETE,

      // Assistance Request Management
      PERMISSIONS.ASSISTANCE_REQUEST_VIEW,
      PERMISSIONS.ASSISTANCE_REQUEST_CREATE,

      // Survey Requests (สำรวจความต้องการ)
      PERMISSIONS.SURVEY_REQUESTS_VIEW,

      // Purchase Orders (จัดซื้อ)
      PERMISSIONS.PURCHASE_ORDER_VIEW,
      PERMISSIONS.PURCHASE_ORDER_CREATE,
      PERMISSIONS.PURCHASE_ORDER_UPDATE,

      // System / Dashboard Access
      PERMISSIONS.CENTRAL_ADMIN_DASHBOARD_VIEW,
    ],
  },

  "FACILITY_ADMIN": {
    description: "ผู้ดูแลระบบระดับหน่วยบริการ - จัดการหน่วยบริการตัวเองและ staff",
    permissions: [
      // Facility Management
      PERMISSIONS.FACILITY_VIEW,
      PERMISSIONS.FACILITY_UPDATE,

      // Facility Staff Management
      PERMISSIONS.FACILITY_STAFF_VIEW,
      PERMISSIONS.FACILITY_STAFF_CREATE,
      PERMISSIONS.FACILITY_STAFF_UPDATE,

      // Equipment Management
      PERMISSIONS.EQUIPMENT_VIEW,
      PERMISSIONS.EQUIPMENT_CREATE,
      PERMISSIONS.EQUIPMENT_UPDATE,

      // Material Management
      PERMISSIONS.MATERIAL_VIEW,
      PERMISSIONS.MATERIAL_CREATE,
      PERMISSIONS.MATERIAL_UPDATE,

      // Service Area Management
      PERMISSIONS.SERVICE_AREA_VIEW,
      PERMISSIONS.SERVICE_AREA_CREATE,
      PERMISSIONS.SERVICE_AREA_UPDATE,
      PERMISSIONS.SERVICE_AREA_DELETE,

      // Survey Management
      PERMISSIONS.SURVEY_VIEW,
      PERMISSIONS.SURVEY_CREATE,
      PERMISSIONS.SURVEY_UPDATE,
      PERMISSIONS.SURVEY_DELETE,

      // Assistance Request Management (view only)
      PERMISSIONS.ASSISTANCE_REQUEST_VIEW,

      // System / Dashboard Access
      PERMISSIONS.FACILITY_ADMIN_DASHBOARD_VIEW,
    ],
  },

  "FACILITY_STAFF": {
    description: "เจ้าหน้าที่ระดับหน่วยบริการ - จัดการ equipment, material, transfer ในหน่วยบริการตัวเอง",
    permissions: [
      // Facility Management
      PERMISSIONS.FACILITY_VIEW,

      // Equipment Management
      PERMISSIONS.EQUIPMENT_VIEW,
      PERMISSIONS.EQUIPMENT_CREATE,
      PERMISSIONS.EQUIPMENT_UPDATE,

      // Material Inventory Management
      PERMISSIONS.MATERIAL_INVENTORY_VIEW,
      PERMISSIONS.MATERIAL_INVENTORY_INCREMENT,
      PERMISSIONS.MATERIAL_INVENTORY_DECREMENT,

      // Household Management
      PERMISSIONS.HOUSEHOLD_VIEW,
      PERMISSIONS.HOUSEHOLD_CREATE,
      PERMISSIONS.HOUSEHOLD_UPDATE,

      // Member Management
      PERMISSIONS.MEMBER_VIEW,
      PERMISSIONS.MEMBER_CREATE,
      PERMISSIONS.MEMBER_UPDATE,
      PERMISSIONS.MEMBER_VERIFY,

      // Survey Management
      PERMISSIONS.SURVEY_VIEW,
      PERMISSIONS.SURVEY_CREATE,
      PERMISSIONS.SURVEY_UPDATE,

      // Assistance Request Management
      PERMISSIONS.ASSISTANCE_REQUEST_VIEW,
      PERMISSIONS.ASSISTANCE_REQUEST_CREATE,

      // Survey Requests (สำรวจความต้องการ)
      PERMISSIONS.SURVEY_REQUESTS_VIEW,
      PERMISSIONS.SURVEY_REQUESTS_CREATE,

      // System / Dashboard Access
      PERMISSIONS.FACILITY_STAFF_DASHBOARD_VIEW,
    ],
  },
};

async function seedPermissions() {
  console.log("[RBAC] Seeding RBAC data...");
  console.log("=".repeat(60));

  // -------------------------------------------
  // 0. Clean up old permissions that are no longer in use
  // -------------------------------------------
  console.log("\n[CLEAN] Cleaning up old permissions...");

  const allPermissions = new Set();
  Object.values(ROLES_AND_PERMISSIONS).forEach((role) => {
    role.permissions.forEach((p) => allPermissions.add(p));
  });

  // Delete permissions that are NOT in the current configuration
  const deleted = await prisma.permission.deleteMany({
    where: {
      name: {
        notIn: Array.from(allPermissions),
      },
    },
  });

  console.log(`[OK] Deleted ${deleted.count} old permissions`);

  // -------------------------------------------
  // 1. Create all permissions
  // -------------------------------------------
  console.log("\n[PERMISSIONS] Creating permissions...");

  const createdPermissions = {};
  let permissionCount = 0;

  for (const permissionName of allPermissions) {
    const permission = await prisma.permission.upsert({
      where: { name: permissionName },
      update: {},
      create: {
        name: permissionName,
        description: generatePermissionDescription(permissionName),
      },
    });
    createdPermissions[permissionName] = permission;
    permissionCount++;
  }

  console.log(`[OK] Created ${permissionCount} permissions`);

  // -------------------------------------------
  // 2. Create roles and assign permissions
  // -------------------------------------------
  console.log("\n[ROLES] Creating roles and assigning permissions...");

  const createdRoles = {};

  for (const [roleName, config] of Object.entries(ROLES_AND_PERMISSIONS)) {
    // Create or update role
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: {
        name: roleName,
      },
    });

    createdRoles[roleName] = role;

    // Delete existing role permissions (for updates)
    await prisma.rolePermission.deleteMany({
      where: { roleId: role.id },
    });

    // Link permissions to role
    for (const permissionName of config.permissions) {
      await prisma.rolePermission.create({
        data: {
          roleId: role.id,
          permissionId: createdPermissions[permissionName].id,
        },
      });
    }

    console.log(
      `[OK] Created role: ${roleName} (${config.permissions.length} permissions)`
    );
  }

  // -------------------------------------------
  // 3. Summary
  // -------------------------------------------
  console.log("\n" + "=".repeat(60));
  console.log("[OK] RBAC seeding complete!");
  console.log("=".repeat(60));
  console.log("\n[SUMMARY] Summary:");
  console.log(`  - Permissions: ${permissionCount}`);
  console.log(`  - Roles: ${Object.keys(ROLES_AND_PERMISSIONS).length}`);
  console.log("\n[ROLE_PERMISSIONS] Role Permissions:");
  for (const [roleName, config] of Object.entries(ROLES_AND_PERMISSIONS)) {
    console.log(`  - ${roleName}: ${config.permissions.length} permissions`);
  }
}

/**
 * Generate a human-readable description for a permission
 */
function generatePermissionDescription(permissionName) {
  const parts = permissionName.split(":");
  const resource = parts[0].replace(/_/g, " ");
  const action = parts[1] || "";

  switch (action) {
    case "view":
      return `View ${resource}`;
    case "create":
      return `Create ${resource}`;
    case "update":
      return `Update ${resource}`;
    case "delete":
      return `Delete ${resource}`;
    case "increment":
      return `Increment ${resource}`;
    case "decrement":
      return `Decrement ${resource}`;
    case "approve":
      return `Approve ${resource}`;
    case "cancel":
      return `Cancel ${resource}`;
    case "verify":
      return `Verify ${resource}`;
    case "inspect":
      return `Inspect ${resource}`;
    case "return":
      return `Return ${resource}`;
    default:
      return `${action} ${resource}`;
  }
}

// Export function for use in main_seed.js (with external prisma support)
export async function seedRBAC(externalPrisma) {
  if (externalPrisma) {
    // Use external prisma instance - don't disconnect
    await seedPermissionsWithClient(externalPrisma);
  } else {
    // Use own prisma instance
    await seedPermissions();
  }
}

// Internal function that uses a client parameter
async function seedPermissionsWithClient(client) {
  console.log("[RBAC] Seeding RBAC data...");
  console.log("=".repeat(60));

  // -------------------------------------------
  // 0. Clean up old permissions that are no longer in use
  // -------------------------------------------
  console.log("\n[CLEAN] Cleaning up old permissions...");

  const allPermissions = new Set();
  Object.values(ROLES_AND_PERMISSIONS).forEach((role) => {
    role.permissions.forEach((p) => allPermissions.add(p));
  });

  // Delete permissions that are NOT in the current configuration
  const deleted = await client.permission.deleteMany({
    where: {
      name: {
        notIn: Array.from(allPermissions),
      },
    },
  });

  console.log(`[OK] Deleted ${deleted.count} old permissions`);

  // -------------------------------------------
  // 1. Create all permissions
  // -------------------------------------------
  console.log("\n[PERMISSIONS] Creating permissions...");

  const createdPermissions = {};
  let permissionCount = 0;

  for (const permissionName of allPermissions) {
    const permission = await client.permission.upsert({
      where: { name: permissionName },
      update: {},
      create: {
        name: permissionName,
        description: generatePermissionDescription(permissionName),
      },
    });
    createdPermissions[permissionName] = permission;
    permissionCount++;
  }

  console.log(`[OK] Created ${permissionCount} permissions`);

  // -------------------------------------------
  // 2. Create roles and assign permissions
  // -------------------------------------------
  console.log("\n[ROLES] Creating roles and assigning permissions...");

  const createdRoles = {};

  for (const [roleName, config] of Object.entries(ROLES_AND_PERMISSIONS)) {
    // Create or update role
    const role = await client.role.upsert({
      where: { name: roleName },
      update: {},
      create: {
        name: roleName,
      },
    });

    createdRoles[roleName] = role;

    // Delete existing role permissions (for updates)
    await client.rolePermission.deleteMany({
      where: { roleId: role.id },
    });

    // Link permissions to role
    for (const permissionName of config.permissions) {
      await client.rolePermission.create({
        data: {
          roleId: role.id,
          permissionId: createdPermissions[permissionName].id,
        },
      });
    }

    console.log(
      `[OK] Created role: ${roleName} (${config.permissions.length} permissions)`
    );
  }

  // -------------------------------------------
  // 3. Summary
  // -------------------------------------------
  console.log("\n" + "=".repeat(60));
  console.log("[OK] RBAC seeding complete!");
  console.log("=".repeat(60));
  console.log("\n[SUMMARY] Summary:");
  console.log(`  - Permissions: ${permissionCount}`);
  console.log(`  - Roles: ${Object.keys(ROLES_AND_PERMISSIONS).length}`);
  console.log("\n[ROLE_PERMISSIONS] Role Permissions:");
  for (const [roleName, config] of Object.entries(ROLES_AND_PERMISSIONS)) {
    console.log(`  - ${roleName}: ${config.permissions.length} permissions`);
  }
}

// Run the seed if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPermissions()
    .catch((e) => {
      console.error("[ERROR] Error seeding RBAC:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
      await pool.end();
    });
}


