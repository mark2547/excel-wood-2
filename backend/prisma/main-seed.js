// Main seed file - runs only users and RBAC seeds
import { seedUsers } from "./seeds/seed-users.js";
import { seedRBAC } from "./seeds/seed-rbac.js";

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting Main Seed for SNAP System...");
  console.log("=".repeat(60));

  // Seed RBAC (roles, permissions, user_roles)
  await seedRBAC(prisma);

  // Seed users
  const { usersCount } = await seedUsers(prisma);

  console.log("\n" + "=".repeat(60));
  console.log("Main Seed completed successfully!");
  console.log("=".repeat(60));
  console.log("\nSummary:");
  console.log(`  - Users: ${usersCount} (Password: 11111111)`);
  console.log(`  - Roles & Permissions seeded`);
  console.log("=".repeat(60));
}

main()
  .catch(async (e) => {
    console.error("Main seed failed:", e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
