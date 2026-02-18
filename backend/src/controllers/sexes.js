import prisma from "../libs/prisma.js";

// GET /sexes - Get all sexes
export async function getSexes(req, res) {
  try {
    const sexes = await prisma.sex.findMany({
      orderBy: { id: "asc" },
    });

    return res.json({ data: sexes });
  } catch (error) {
    console.error("Get sexes error:", error);
    return res.status(500).json({ message: "Failed to fetch sexes" });
  }
}
