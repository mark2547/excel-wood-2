import prisma from "../libs/prisma.js";

// GET /api/equipment-types - Get all equipment types (EquipmentType)
export async function getEquipmentTypes(req, res) {
  try {
    const types = await prisma.equipmentType.findMany({
      orderBy: { id: "asc" },
      include: {
        _count: {
          select: { categories: true },
        },
      },
    });

    return res.json(types);
  } catch (error) {
    console.error("Get equipment types error:", error);
    return res.status(500).json({ error: error.message });
  }
}

// POST /api/equipment-types - Create equipment type (EquipmentType)
export async function createEquipmentType(req, res) {
  try {
    const { name } = req.body;

    const existing = await prisma.equipmentType.findUnique({
      where: { name },
    });

    if (existing) {
      return res.status(400).json({ message: "หมวดรายการหลักนี้มีอยู่ในระบบแล้ว" });
    }

    const type = await prisma.equipmentType.create({
      data: {
        name,
      },
    });

    return res.status(201).json(type);
  } catch (error) {
    console.error("Create equipment type error:", error);

    // Handle unique constraint violation on name
    if (error.code === "P2002" && error.meta?.target?.includes("name")) {
      return res.status(400).json({ message: "หมวดรายการหลักนี้มีอยู่ในระบบแล้ว" });
    }

    return res.status(500).json({ message: "Failed to create equipment type" });
  }
}

// PATCH /api/equipment-types/:id - Update equipment type (EquipmentType)
export async function updateEquipmentType(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // Check if name already exists in another equipment type
    if (name) {
      const existing = await prisma.equipmentType.findFirst({
        where: {
          name,
          id: { not: parseInt(id) },
        },
      });
      if (existing) {
        return res.status(400).json({ message: "หมวดรายการหลักนี้มีอยู่ในระบบแล้ว" });
      }
    }

    const type = await prisma.equipmentType.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
      },
    });

    return res.json(type);
  } catch (error) {
    console.error("Update equipment type error:", error);

    // Handle unique constraint violation on name
    if (error.code === "P2002" && error.meta?.target?.includes("name")) {
      return res.status(400).json({ message: "หมวดรายการหลักนี้มีอยู่ในระบบแล้ว" });
    }

    return res.status(500).json({ message: "Failed to update equipment type" });
  }
}
