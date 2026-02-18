import prisma from "../libs/prisma.js";

// GET /api/material-inventories - List with facility scoping
export const getMaterialInventories = async (req, res) => {
  try {
    const { search = "", facilityId, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    // 1. Facility-scoped filtering
    const userRoles = req.user?.roles || [];

    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      // Force filter by user's facility
      where.facilityId = req.user.facilityId;
    } else if (facilityId) {
      // Central users can filter by specific facility
      where.facilityId = parseInt(facilityId);
    }

    // 2. Search in material name
    if (search) {
      where.material = {
        name: { contains: search, mode: "insensitive" },
      };
    }

    // 3. Fetch with parallel queries
    const [total, materialInventories] = await Promise.all([
      prisma.materialInventory.count({ where }),
      prisma.materialInventory.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          material: true,
          facility: {
            select: { id: true, name: true },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return res.json({
      data: materialInventories,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get material inventories error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch material inventories" });
  }
};

// GET /api/material-inventories/:facilityId/:materialId - Get by composite key
export const getMaterialInventoryById = async (req, res) => {
  try {
    const { facilityId, materialId } = req.params;

    const materialInventory = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: parseInt(facilityId),
          materialId: parseInt(materialId),
        },
      },
      include: {
        material: true,
        facility: true,
      },
    });

    if (!materialInventory) {
      return res.status(404).json({ message: "Material inventory not found" });
    }

    return res.json(materialInventory);
  } catch (error) {
    console.error("Get material inventory by ID error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch material inventory" });
  }
};

// POST /api/material-inventories - Create inventory record
export const createMaterialInventory = async (req, res) => {
  try {
    const { materialId, facilityId, quantity } = req.body;

    // 1. Validate required fields
    if (!materialId || !facilityId || quantity === undefined) {
      return res.status(400).json({
        message: "Missing required fields (materialId, facilityId, quantity)",
      });
    }

    // 2. Sanitize inputs
    const parsedMaterialId = parseInt(materialId);
    const parsedFacilityId = parseInt(facilityId);
    const parsedQuantity = parseInt(quantity);

    if (parsedQuantity < 0) {
      return res.status(400).json({ message: "Quantity cannot be negative" });
    }

    // 3. Determine target facility ID (FACILITY users only)
    const targetFacilityId = req.user.facilityId || parsedFacilityId;

    // 4. Verify material exists
    const material = await prisma.material.findUnique({
      where: { id: parsedMaterialId },
    });

    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    // 5. Verify facility exists
    const facility = await prisma.facility.findUnique({
      where: { id: targetFacilityId },
    });

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // 6. Check if inventory record already exists
    const existing = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: targetFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        message: "Inventory record already exists for this material and facility",
      });
    }

    // 7. Create new inventory record
    const result = await prisma.materialInventory.create({
      data: {
        facilityId: targetFacilityId,
        materialId: parsedMaterialId,
        quantity: parsedQuantity,
      },
      include: {
        material: true,
        facility: { select: { id: true, name: true } },
      },
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error("Create material inventory error:", error);

    if (error.code === "P2002") {
      return res.status(400).json({
        message: "Inventory record already exists for this material and facility",
      });
    }

    return res.status(500).json({
      message: error.message || "Failed to create material inventory",
    });
  }
};

// PUT /api/material-inventories/:facilityId/:materialId - Update quantity
export const updateMaterialInventory = async (req, res) => {
  try {
    const { facilityId, materialId } = req.params;
    const { quantity } = req.body;

    // 1. Parse IDs
    const parsedFacilityId = parseInt(facilityId);
    const parsedMaterialId = parseInt(materialId);

    // 2. Find existing
    const existing = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    if (!existing) {
      return res.status(404).json({ message: "Material inventory not found" });
    }

    // 3. Permission check - ensure user can only update their facility's materials
    if (existing.facilityId !== req.user.facilityId) {
      return res.status(403).json({ message: "Permission denied" });
    }

    // 4. Validate quantity
    if (quantity !== undefined) {
      const parsedQuantity = parseInt(quantity);
      if (parsedQuantity < 0) {
        return res
          .status(400)
          .json({ message: "Quantity cannot be negative" });
      }
    }

    // 5. Update
    const updated = await prisma.materialInventory.update({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
      data: {
        quantity: quantity !== undefined ? parseInt(quantity) : undefined,
      },
      include: {
        material: true,
        facility: { select: { id: true, name: true } },
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error("Update material inventory error:", error);
    return res
      .status(500)
      .json({ message: "Failed to update material inventory" });
  }
};

// DELETE /api/material-inventories/:facilityId/:materialId - Remove from inventory
export const deleteMaterialInventory = async (req, res) => {
  try {
    const { facilityId, materialId } = req.params;

    // 1. Parse IDs
    const parsedFacilityId = parseInt(facilityId);
    const parsedMaterialId = parseInt(materialId);

    // 2. Find existing
    const existing = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    if (!existing) {
      return res.status(404).json({ message: "Material inventory not found" });
    }

    // 3. Permission check - ensure user can only delete their facility's materials
    if (existing.facilityId !== req.user.facilityId) {
      return res.status(403).json({ message: "Permission denied" });
    }

    // 4. Delete
    await prisma.materialInventory.delete({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    return res.json({
      message: "Material inventory deleted successfully",
      facilityId: parsedFacilityId,
      materialId: parsedMaterialId,
    });
  } catch (error) {
    console.error("Delete material inventory error:", error);
    return res
      .status(500)
      .json({ message: "Failed to delete material inventory" });
  }
};

// GET /api/facilities/:facilityId/material-inventories - Convenience endpoint
export const getInventoriesByFacility = async (req, res) => {
  try {
    const { facilityId } = req.params;

    const materialInventories = await prisma.materialInventory.findMany({
      where: { facilityId: parseInt(facilityId) },
      include: {
        material: true,
      },
      orderBy: { material: { name: "asc" } },
    });

    return res.json(materialInventories);
  } catch (error) {
    console.error("Get inventories by facility error:", error);
    return res
      .status(500)
      .json({ message: "Failed to fetch inventories" });
  }
};

// POST /api/material-inventories/:facilityId/:materialId/increment - Increment quantity
export const incrementMaterialQuantity = async (req, res) => {
  try {
    const { facilityId, materialId } = req.params;
    const { amount } = req.body;

    // 1. Parse IDs
    const parsedFacilityId = parseInt(facilityId);
    const parsedMaterialId = parseInt(materialId);

    // 2. Find existing
    const existing = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    if (!existing) {
      return res.status(404).json({ message: "Material inventory not found" });
    }

    // 3. Permission check
    if (existing.facilityId !== req.user.facilityId) {
      return res.status(403).json({ message: "Permission denied" });
    }

    // 4. Validate amount
    const parsedAmount = parseInt(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be a positive number" });
    }

    // 5. Increment
    const newQuantity = existing.quantity + parsedAmount;

    const updated = await prisma.materialInventory.update({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
      data: {
        quantity: newQuantity,
      },
      include: {
        material: true,
        facility: { select: { id: true, name: true } },
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error("Increment material quantity error:", error);
    return res
      .status(500)
      .json({ message: "Failed to increment material quantity" });
  }
};

// POST /api/material-inventories/:facilityId/:materialId/decrement - Decrement quantity
export const decrementMaterialQuantity = async (req, res) => {
  try {
    const { facilityId, materialId } = req.params;
    const { amount } = req.body;

    // 1. Parse IDs
    const parsedFacilityId = parseInt(facilityId);
    const parsedMaterialId = parseInt(materialId);

    // 2. Find existing
    const existing = await prisma.materialInventory.findUnique({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
    });

    if (!existing) {
      return res.status(404).json({ message: "Material inventory not found" });
    }

    // 3. Permission check
    if (existing.facilityId !== req.user.facilityId) {
      return res.status(403).json({ message: "Permission denied" });
    }

    // 4. Validate amount
    const parsedAmount = parseInt(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be a positive number" });
    }

    // 5. Check if enough stock
    const newQuantity = existing.quantity - parsedAmount;
    if (newQuantity < 0) {
      return res.status(400).json({
        message: `สต็อกไม่พอ (มี ${existing.quantity}, ต้องการ ${parsedAmount})`,
      });
    }

    // 6. Decrement
    const updated = await prisma.materialInventory.update({
      where: {
        materialId_facilityId: {
          facilityId: parsedFacilityId,
          materialId: parsedMaterialId,
        },
      },
      data: {
        quantity: newQuantity,
      },
      include: {
        material: true,
        facility: { select: { id: true, name: true } },
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error("Decrement material quantity error:", error);
    return res
      .status(500)
      .json({ message: "Failed to decrement material quantity" });
  }
};
