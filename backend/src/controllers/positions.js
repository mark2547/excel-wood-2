import prisma from "../libs/prisma.js";

export const getPositions = async (_req, res) => {
  try {
    const positions = await prisma.position.findMany({
      orderBy: { name: "asc" },
    });
    return res.json(positions);
  } catch (error) {
    console.error("Get positions error:", error);
    return res.status(500).json({ message: "Failed to fetch positions" });
  }
};
