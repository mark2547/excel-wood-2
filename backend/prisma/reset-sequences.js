/**
 * Reset Autoincrement Sequences
 *
 * Fixes "Unique constraint failed on the fields: (`id`)" error
 * by resetting all sequences to start from max(id) + 1
 *
 * Usage: node prisma/reset-sequences.js
 */

import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

/**
 * Reset sequence for a specific table
 */
async function resetSequence(tableName, columnName = 'id') {
  const sequenceName = `${tableName}_${columnName}_seq`;

  const result = await prisma.$queryRawUnsafe(`
    SELECT setval(
      pg_get_serial_sequence('${tableName}', '${columnName}'),
      COALESCE((SELECT MAX(${columnName}) FROM "${tableName}"), 0) + 1,
      false
    );
  `);

  console.log(`[OK] Reset sequence: ${sequenceName}`);
  return result;
}

/**
 * Reset all sequences in the database
 */
async function resetAllSequences() {
  console.log("[RESET] Resetting autoincrement sequences...");
  console.log("=".repeat(60));

  try {
    // List of tables to reset (add more if needed)
    const tables = [
      'facilities',
      'users',
      'equipment',
      'equipment_categories',
      'equipment_types',
      'materials',
      'households',
      'members',
      'surveys',
      'assistance_requests',
      'fiscal_years',
      'fiscal_year_equipment_category_assignments',
      'fiscal_year_material_assignments',
      'material_inventories',
      'service_areas',
      'provinces',
      'amphoes',
      'tambons',
      'villages',
      'roles',
      'permissions',
      'role_permissions',
      'user_roles',
    ];

    for (const table of tables) {
      try {
        await resetSequence(table);
      } catch (error) {
        // Table might not exist or doesn't have a sequence
        console.log(`[SKIP] ${table} - ${error.message}`);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("[OK] Sequence reset complete!");
    console.log("=".repeat(60));
  } catch (error) {
    console.error("[ERROR] Failed to reset sequences:", error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  resetAllSequences()
    .catch((e) => {
      console.error("[ERROR] Error:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
      await pool.end();
    });
}

export { resetAllSequences };
