import prisma from "../libs/prisma.js";
import { deleteFile, moveFile, removeFolder } from "../utils/file-helper.js";

// GET /equipments
export const getEquipments = async (req, res) => {
  try {
    const {
      search = "",
      facilityId,
      categoryId,
      status,
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    // Build status name to ID map if filtering by status
    let statusNameToId = {};
    if (status) {
      const statuses = await prisma.equipmentStatus.findMany({
        select: { id: true, name: true },
      });
      statuses.forEach((s) => {
        statusNameToId[s.name] = s.id;
      });
    }

    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
      ];
    }

    if (facilityId) where.facilityId = parseInt(facilityId);
    if (categoryId) where.categoryId = parseInt(categoryId);
    if (status && statusNameToId[status]) {
      where.statusId = statusNameToId[status];
    }

    const userRoles = req.user?.roles || [];
    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      if (req.user.facilityId) {
        where.facilityId = req.user.facilityId;
      }
    }

    const [total, equipments] = await Promise.all([
      prisma.equipment.count({ where }),
      prisma.equipment.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          equipmentImages: {
            select: { id: true, url: true },
            orderBy: { order: "asc" },
          },
          equipmentType: true,
          category: true,
          status: true,
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return res.json({
      data: equipments,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get equipments error:", error);
    return res.status(500).json({ message: "Failed to fetch equipments" });
  }
};

// GET /equipments/:id (supports both integer id and string code)
export const getEquipmentById = async (req, res) => {
  try {
    const { id } = req.params;

    let equipment = null;

    // Try searching by ID first (if numeric)
    if (/^\d+$/.test(id)) {
      equipment = await prisma.equipment.findUnique({
        where: { id: parseInt(id) },
        include: {
          equipmentImages: {
            orderBy: { order: "asc" },
          },
          equipmentType: true,
          category: true,
          status: true,
          facility: true,
        },
      });
    }

    // If not found, try by code
    if (!equipment) {
      equipment = await prisma.equipment.findUnique({
        where: { code: id },
        include: {
          equipmentImages: {
            orderBy: { order: "asc" },
          },
          equipmentType: true,
          category: true,
          status: true,
          facility: true,
        },
      });
    }

    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    return res.json(equipment);
  } catch (error) {
    console.error("Get equipment by ID error:", error);
    return res.status(500).json({ message: "Failed to fetch equipment" });
  }
};

// POST /equipments (Create)
export const createEquipment = async (req, res) => {
  const uploadedFiles = req.files || [];
  console.log(
    "📸 Uploaded files:",
    uploadedFiles.length,
    uploadedFiles.map((f) => ({ filename: f.filename, path: f.path }))
  );

  try {
    const {
      code,
      equipmentTypeId,
      categoryId,
      status,
      facilityId,
    } = req.body;

    if (!code || !equipmentTypeId) {
      throw new Error("Missing required fields (code, equipmentTypeId)");
    }

    const existingEquipment = await prisma.equipment.findUnique({
      where: { code },
    });
    if (existingEquipment) {
      throw new Error(`รหัสครุภัณฑ์ ${code} มีอยู่ในระบบแล้ว`);
    }

    let targetFacilityId = facilityId;
    const userRoles = req.user?.roles || [];

    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      targetFacilityId = req.user.facilityId;
    }

    targetFacilityId = targetFacilityId ? parseInt(targetFacilityId) : null;

    const equipment = await prisma.equipment.create({
      data: {
        code,
        equipmentTypeId: parseInt(equipmentTypeId),
        categoryId: categoryId ? parseInt(categoryId) : null,
        statusId: status ? parseInt(status) : 1,
        facilityId: targetFacilityId,
      },
    });

    if (uploadedFiles.length > 0) {
      const targetDir = `public/uploads/equipments/${equipment.code}`;
      console.log("📁 Target directory:", targetDir);

      for (let index = 0; index < uploadedFiles.length; index++) {
        const file = uploadedFiles[index];
        moveFile(file.path, targetDir, file.filename);

        const imageRecord = await prisma.equipmentImage.create({
          data: {
            url: `/uploads/equipments/${equipment.code}/${file.filename}`,
            equipmentId: equipment.id,
            order: index,
          },
        });
        console.log(`✅ Created image record ${index + 1}:`, imageRecord);
      }
    }

    const result = await prisma.equipment.findUnique({
      where: { id: equipment.id },
      include: {
        equipmentImages: {
          orderBy: { order: "asc" },
        },
        equipmentType: true,
        category: true,
      },
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error("Create equipment error:", error);

    if (uploadedFiles.length > 0) {
      uploadedFiles.forEach((file) => deleteFile(file.path));
    }

    return res
      .status(400)
      .json({ message: error.message || "Failed to create equipment" });
  }
};

// PUT /equipments/:id (Update - supports both integer id and string code)
export const updateEquipment = async (req, res) => {
  const { id } = req.params;
  const uploadedFiles = req.files || [];

  try {
    const {
      equipmentTypeId,
      categoryId,
      status,
      deleteImageIds, // รับ array ของ id รูปที่จะลบ
    } = req.body;

    // Support both integer id and string code lookup
    const isNumeric = /^\d+$/.test(id);
    const whereClause = isNumeric ? { id: parseInt(id) } : { code: id };

    const existingEquipment = await prisma.equipment.findUnique({
      where: whereClause,
    });
    if (!existingEquipment)
      return res.status(404).json({ message: "Equipment not found" });

    const userRoles = req.user?.roles || [];
    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      if (existingEquipment.facilityId !== req.user.facilityId) {
        uploadedFiles.forEach((f) => deleteFile(f.path));
        return res.status(403).json({ message: "Permission denied" });
      }
    }

    if (deleteImageIds) {
      const idsToDelete = (
        Array.isArray(deleteImageIds) ? deleteImageIds : [deleteImageIds]
      )
        .map(Number)
        .filter((n) => !isNaN(n));

      if (idsToDelete.length > 0) {
        const imagesToDelete = await prisma.equipmentImage.findMany({
          where: { id: { in: idsToDelete }, equipmentId: existingEquipment.id },
        });

        imagesToDelete.forEach((img) => {
          deleteFile(`public${img.url}`);
        });

        await prisma.equipmentImage.deleteMany({
          where: { id: { in: idsToDelete } },
        });
      }
    }

    if (uploadedFiles.length > 0) {
      const targetDir = `public/uploads/equipments/${existingEquipment.code}`;
      const newImagesData = [];

      const existingImages = await prisma.equipmentImage.findMany({
        where: { equipmentId: existingEquipment.id },
        orderBy: { order: "desc" },
        take: 1,
      });
      const startOrder =
        existingImages.length > 0 ? existingImages[0].order + 1 : 0;

      for (let index = 0; index < uploadedFiles.length; index++) {
        const file = uploadedFiles[index];
        moveFile(file.path, targetDir, file.filename);
        newImagesData.push({
          url: `/uploads/equipments/${existingEquipment.code}/${file.filename}`,
          equipmentId: existingEquipment.id,
          order: startOrder + index,
        });
      }

      await prisma.equipmentImage.createMany({
        data: newImagesData,
      });
    }

    const updateData = {};
    if (equipmentTypeId) updateData.equipmentTypeId = parseInt(equipmentTypeId);
    if (categoryId !== undefined) {
      updateData.categoryId = categoryId ? parseInt(categoryId) : null;
    }
    if (status) updateData.statusId = parseInt(status);

    const updated = await prisma.equipment.update({
      where: { id: existingEquipment.id },
      data: updateData,
      include: {
        equipmentImages: {
          orderBy: { order: "asc" },
        },
        equipmentType: true,
        category: true,
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error("Update equipment error:", error);

    if (uploadedFiles.length > 0) {
      uploadedFiles.forEach((file) => deleteFile(file.path));
    }

    return res.status(500).json({ message: "Failed to update equipment" });
  }
};

// DELETE /equipments/:id (supports both integer id and string code)
export const deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params;

    // Support both integer id and string code lookup
    const isNumeric = /^\d+$/.test(id);
    const whereClause = isNumeric ? { id: parseInt(id) } : { code: id };

    const existingEquipment = await prisma.equipment.findUnique({
      where: whereClause,
    });
    if (!existingEquipment)
      return res.status(404).json({ message: "Equipment not found" });

    const userRoles = req.user?.roles || [];
    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      if (existingEquipment.facilityId === null) {
        return res.status(403).json({
          message: "Cannot delete equipment without facility assignment",
        });
      }
      if (existingEquipment.facilityId !== req.user.facilityId) {
        return res.status(403).json({
          message:
            "Permission denied: This equipment belongs to another facility",
        });
      }
    }

    await prisma.equipment.delete({ where: { id: existingEquipment.id } });

    const folderPath = `public/uploads/equipments/${existingEquipment.code}`;
    removeFolder(folderPath);

    return res.json({ message: "Equipment deleted successfully" });
  } catch (error) {
    console.error("Delete equipment error:", error);
    return res.status(500).json({ message: "Failed to delete equipment" });
  }
};

// GET /equipments/stats/dashboard
export const getEquipmentStats = async (req, res) => {
  try {
    const userRoles = req.user?.roles || [];
    const where = {};

    if (
      userRoles.includes("FACILITY_ADMIN") ||
      userRoles.includes("FACILITY_STAFF")
    ) {
      if (req.user.facilityId) {
        where.facilityId = req.user.facilityId;
      }
    }

    const statuses = await prisma.equipmentStatus.findMany({
      select: { id: true, name: true },
    });

    const statusMap = {};
    statuses.forEach((s) => {
      statusMap[s.name] = s.id;
    });

    const [
      availableCount,
      borrowedCount,
      brokenCount,
      maintenanceCount,
      retiredCount,
    ] = await Promise.all([
      prisma.equipment.count({ where: { ...where, statusId: statusMap["AVAILABLE"] } }),
      prisma.equipment.count({ where: { ...where, statusId: statusMap["BORROWED"] } }),
      prisma.equipment.count({ where: { ...where, statusId: statusMap["BROKEN"] } }),
      prisma.equipment.count({ where: { ...where, statusId: statusMap["MAINTENANCE"] } }),
      prisma.equipment.count({ where: { ...where, statusId: statusMap["RETIRED"] } }),
    ]);

    return res.json({
      stats: {
        available: availableCount,
        borrowed: borrowedCount,
        broken: brokenCount,
        maintenance: maintenanceCount,
        retired: retiredCount,
        total:
          availableCount +
          borrowedCount +
          brokenCount +
          maintenanceCount +
          retiredCount,
      },
    });
  } catch (error) {
    console.error("Get equipment stats error:", error);
    return res.status(500).json({ message: "Failed to fetch equipment stats" });
  }
};
