import prisma from "../libs/prisma.js";

// GET /api/equipment-categories - Get all equipment categories (with optional typeId filter)
export async function getEquipmentCategories(req, res) {
  try {
    const { typeId } = req.query;

    const where = typeId ? { typeId: parseInt(typeId) } : {};

    const categories = await prisma.equipmentCategory.findMany({
      where,
      orderBy: { id: "asc" },
      include: {
        type: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: { equipments: true },
        },
      },
    });

    return res.json(categories);
  } catch (error) {
    console.error("Get equipment categories error:", error);
    return res.status(500).json({ error: error.message });
  }
}

// POST /api/equipment-categories - Create equipment category
export async function createEquipmentCategory(req, res) {
  try {
    const { name, unit, typeId, code } = req.body;

    // Validate required fields
    if (!name || name === "") {
      return res.status(400).json({ message: "กรุณาระบุชื่อหมวดรายการย่อย" });
    }
    if (!code || code === "") {
      return res.status(400).json({ message: "กรุณาระบุรหัส" });
    }
    if (!unit || unit === "") {
      return res.status(400).json({ message: "กรุณาระบุหน่วยนับ" });
    }
    if (!typeId) {
      return res.status(400).json({ message: "กรุณาระบุประเภท" });
    }

    // Validate typeId exists
    const type = await prisma.equipmentType.findUnique({
      where: { id: parseInt(typeId) },
    });
    if (!type) {
      return res.status(400).json({ error: "ไม่พบประเภทครุภัณฑ์ที่ระบุ" });
    }

    // Check if name already exists
    const existingName = await prisma.equipmentCategory.findFirst({
      where: { name },
    });
    if (existingName) {
      return res.status(400).json({ message: "หมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
    }

    // Check if code already exists
    const existingCode = await prisma.equipmentCategory.findFirst({
      where: { code: String(code) },
    });
    if (existingCode) {
      return res.status(400).json({ message: "รหัสหมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
    }

    const category = await prisma.equipmentCategory.create({
      data: {
        name,
        unit,
        typeId: parseInt(typeId),
        code: String(code),
      },
      include: {
        type: true,
      },
    });

    return res.status(201).json(category);
  } catch (error) {
    console.error("Create equipment category error:", error);

    // Handle unique constraint violations
    if (error.code === "P2002") {
      if (error.meta?.target?.includes("name")) {
        return res.status(400).json({ message: "หมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
      }
      if (error.meta?.target?.includes("code")) {
        return res.status(400).json({ message: "รหัสหมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
      }
    }

    return res.status(500).json({ message: "Failed to create equipment category" });
  }
}

// PATCH /api/equipment-categories/:id - Update equipment category
export async function updateEquipmentCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, unit, typeId, code } = req.body;

    // Validate required fields
    if (!name || name === "") {
      return res.status(400).json({ message: "กรุณาระบุชื่อหมวดรายการย่อย" });
    }
    if (!code || code === "") {
      return res.status(400).json({ message: "กรุณาระบุรหัส" });
    }
    if (!unit || unit === "") {
      return res.status(400).json({ message: "กรุณาระบุหน่วยนับ" });
    }
    if (!typeId) {
      return res.status(400).json({ message: "กรุณาระบุประเภท" });
    }

    // Validate typeId exists
    const type = await prisma.equipmentType.findUnique({
      where: { id: parseInt(typeId) },
    });
    if (!type) {
      return res.status(400).json({ error: "ไม่พบประเภทครุภัณฑ์ที่ระบุ" });
    }

    // Check if name already exists in another category
    const existingName = await prisma.equipmentCategory.findFirst({
      where: {
        name,
        id: { not: parseInt(id) },
      },
    });
    if (existingName) {
      return res.status(400).json({ message: "หมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
    }

    // Check if code already exists in another category
    const existingCode = await prisma.equipmentCategory.findFirst({
      where: {
        code: String(code),
        id: { not: parseInt(id) },
      },
    });
    if (existingCode) {
      return res.status(400).json({ message: "รหัสหมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
    }

    const category = await prisma.equipmentCategory.update({
      where: { id: parseInt(id) },
      data: {
        name,
        unit,
        typeId: parseInt(typeId),
        code: String(code),
      },
      include: {
        type: true,
      },
    });

    return res.json(category);
  } catch (error) {
    console.error("Update equipment category error:", error);

    // Handle unique constraint violations
    if (error.code === "P2002") {
      if (error.meta?.target?.includes("name")) {
        return res.status(400).json({ message: "หมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
      }
      if (error.meta?.target?.includes("code")) {
        return res.status(400).json({ message: "รหัสหมวดรายการย่อยนี้มีอยู่ในระบบแล้ว" });
      }
    }

    return res.status(500).json({ message: "Failed to update equipment category" });
  }
}
