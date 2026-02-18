import prisma from "../libs/prisma.js";

// GET /disability-types - Get all disability types
export async function getDisabilityTypes(req, res) {
  try {
    const disabilityTypes = await prisma.disabilityType.findMany({
      orderBy: { id: "asc" },
    });

    return res.json({ data: disabilityTypes });
  } catch (error) {
    console.error("Get disability types error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch disability types" });
  }
}
