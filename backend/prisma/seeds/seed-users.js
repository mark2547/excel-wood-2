// prisma/seeds/seed-users.js
// Seed users for production use - only Central Admin
import { hashPassword } from "../../src/libs/password.js";

const hashedPassword = await hashPassword("11111111");

export async function seedUsers(prisma) {
  console.log("\n Seeding Users...");

  // Get role for RBAC
  const centralAdminRole = await prisma.role.findUnique({ where: { name: "CENTRAL_ADMIN" } });

  if (!centralAdminRole) {
    throw new Error("CENTRAL_ADMIN role not found. Please run seed-rbac.js first.");
  }

  // --- Central Admin (อบจ.) ---
  console.log("  Creating/Updating Central Admin...");

  const centralAdmin = await prisma.user.upsert({
    where: { username: "centraladmin" },
    update: {}, // Don't update anything if exists
    create: {
      username: "centraladmin",
      password: hashedPassword,
      fname: "แอดมิน",
      lname: "ส่วนกลาง (อบจ.)",
      phone: "042000001",
      email: "admin@sakon.go.th",
      isActive: true,
    },
  });

  // Assign role to central admin (only if not already assigned)
  const existingUserRole = await prisma.userRole.findUnique({
    where: {
      userId_roleId: {
        userId: centralAdmin.id,
        roleId: centralAdminRole.id,
      },
    },
  });

  if (!existingUserRole) {
    await prisma.userRole.create({
      data: {
        userId: centralAdmin.id,
        roleId: centralAdminRole.id,
      },
    });
  }

  console.log("  [OK] Created/Updated Central Admin");

  // Print login credentials
  console.log("\n Login Credentials:");
  console.log("=".repeat(50));
  console.log("Central Admin (อบจ.):");
  console.log("  Username: centraladmin");
  console.log("  Password: 11111111");
  console.log("  Email: admin@sakon.go.th");
  console.log("=".repeat(50));

  return { usersCount: 1 };
}
