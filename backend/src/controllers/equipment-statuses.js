import prisma from "../libs/prisma.js";

export const getEquipmentStatuses = async (_req, res) => {
  try {
    const statuses = await prisma.equipmentStatus.findMany({
      orderBy: { id: "asc" },
    });
    return res.json(statuses);
  } catch (error) {
    console.error("Get equipment statuses error:", error);
    return res.status(500).json({ message: "Failed to fetch equipment statuses" });
  }
};
