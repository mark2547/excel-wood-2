import prisma from "../libs/prisma.js";

// GET /api/materials - List all materials
export const getMaterials = async (req, res) => {
  try {
    const { search } = req.query;

    const where = {};
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const materials = await prisma.material.findMany({
      where,
      orderBy: { id: "asc" },
    });

    return res.json(materials);
  } catch (error) {
    console.error("Get materials error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch materials" });
  }
};

// GET /api/materials/:id - Get by ID
export const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;

    const material = await prisma.material.findUnique({
      where: { id: parseInt(id) },
      include: {
        materialInventories: {
          include: {
            facility: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    return res.json(material);
  } catch (error) {
    console.error("Get material by ID error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch material" });
  }
};

// POST /api/materials - Create
export const createMaterial = async (req, res) => {
  try {
    const { name, unit } = req.body;

    if (!name || !unit) {
      return res
        .status(400)
        .json({ message: "name and unit are required" });
    }

    // Check if name already exists
    const existing = await prisma.material.findFirst({
      where: { name: name.trim() },
    });

    if (existing) {
      return res.status(400).json({ message: "วัสดุนี้มีอยู่ในระบบแล้ว" });
    }

    const material = await prisma.material.create({
      data: {
        name: name.trim(),
        unit: unit.trim(),
      },
    });

    return res.status(201).json(material);
  } catch (error) {
    console.error("Create material error:", error);

    // Handle unique constraint violation on name
    if (error.code === "P2002" && error.meta?.target?.includes("name")) {
      return res.status(400).json({ message: "วัสดุนี้มีอยู่ในระบบแล้ว" });
    }

    return res
      .status(500)
      .json({ message: "Failed to create material" });
  }
};

// PATCH /api/materials/:id - Update
export const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, unit } = req.body;

    // Check if name already exists in another material
    if (name) {
      const existing = await prisma.material.findFirst({
        where: {
          name: name.trim(),
          id: { not: parseInt(id) },
        },
      });
      if (existing) {
        return res.status(400).json({ message: "วัสดุนี้มีอยู่ในระบบแล้ว" });
      }
    }

    const material = await prisma.material.update({
      where: { id: parseInt(id) },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(unit !== undefined && { unit: unit.trim() }),
      },
    });

    return res.json(material);
  } catch (error) {
    console.error("Update material error:", error);

    // Handle unique constraint violation on name
    if (error.code === "P2002" && error.meta?.target?.includes("name")) {
      return res.status(400).json({ message: "วัสดุนี้มีอยู่ในระบบแล้ว" });
    }

    return res
      .status(500)
      .json({ message: "Failed to update material" });
  }
};
