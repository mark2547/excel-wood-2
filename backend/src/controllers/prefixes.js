// controllers/prefixes.js
import prisma from "../libs/prisma.js";

/**
 * Get all prefixes
 * GET /api/prefixes
 */
export async function getAllPrefixes(req, res) {
  try {
    const prefixes = await prisma.prefix.findMany({
      orderBy: {
        id: "asc",
      },
      select: {
        id: true,
        name: true,
      },
    });

    return res.json({ data: prefixes });
  } catch (error) {
    console.error("Error fetching prefixes:", error);
    return res.status(500).json({ message: "Failed to fetch prefixes" });
  }
}
