import prisma from "../libs/prisma.js";

// GET /villages - Get villages by tambonId with pagination and search
export async function getVillagesByTambon(req, res) {
  try {
    const { tambonId, search = "", page = 1, limit = 50 } = req.query;

    if (!tambonId) {
      return res.status(400).json({ message: "tambonId is required" });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {
      tambonId: Number(tambonId),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { code: { contains: search } },
        ],
      }),
    };

    // Get total count for pagination
    const total = await prisma.village.count({ where });

    // Get villages with pagination
    const villages = await prisma.village.findMany({
      where,
      skip,
      take: limitNum,
      select: {
        id: true,
        name: true,
        code: true,
        moo: true,
        tambonId: true,
        tambon: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { code: "asc" },
    });

    return res.json({
      data: villages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    // Log detailed error for debugging
    console.error("=== VILLAGES API ERROR ===");
    console.error("Query params:", req.query);
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error code:", error.code);
    console.error("Full error:", error);
    console.error("==========================");

    // Send error details to frontend
    return res.status(500).json({
      message: "Failed to fetch villages",
      error: error.message,
      code: error.code,
      name: error.name
    });
  }
}
