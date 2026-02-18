import prisma from "../libs/prisma.js";

// GET /api/service-areas - List all service areas (filtered by facility)
export async function getServiceAreas(req, res) {
  try {
    const { facilityId, page = 1, limit = 100 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    // Facility staff/admin can only view their own facility's service areas
    // Central admin can view any facility's service areas
    const userRoles = req.user?.roles || [];
    if (
      (userRoles.includes("FACILITY_STAFF") ||
        userRoles.includes("FACILITY_ADMIN")) &&
      req.user?.facilityId
    ) {
      where.facilityId = req.user.facilityId;
    } else if (facilityId) {
      where.facilityId = Number(facilityId);
    }

    // Get total count for pagination
    const total = await prisma.serviceArea.count({ where });

    // Get service areas with relations
    const serviceAreas = await prisma.serviceArea.findMany({
      where,
      skip,
      take: limitNum,
      include: {
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            name: true,
            amphoe: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        village: {
          select: {
            id: true,
            name: true,
            moo: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      data: serviceAreas,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get service areas error:", error);
    return res.status(500).json({ message: "Failed to fetch service areas" });
  }
}

// GET /api/service-areas/:id - Get single service area
export async function getServiceAreaById(req, res) {
  try {
    const { id } = req.params;

    const serviceArea = await prisma.serviceArea.findUnique({
      where: { id: Number(id) },
      include: {
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            name: true,
            amphoe: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        village: {
          select: {
            id: true,
            name: true,
            moo: true,
          },
        },
      },
    });

    if (!serviceArea) {
      return res.status(404).json({ message: "Service area not found" });
    }

    return res.json(serviceArea);
  } catch (error) {
    console.error("Get service area by ID error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// POST /api/service-areas - Create new service area
export async function createServiceArea(req, res) {
  try {
    const { facilityId, tambonId, villageId } = req.body;
    const user = req.user;

    // Validation
    if (!facilityId) {
      return res.status(400).json({ message: "Facility ID is required" });
    }

    // Facility staff/admin can only create service areas for their own facility
    const userRoles = user?.roles || [];
    if (
      (userRoles.includes("FACILITY_STAFF") ||
        userRoles.includes("FACILITY_ADMIN")) &&
      user?.facilityId !== Number(facilityId)
    ) {
      return res
        .status(403)
        .json({ message: "You can only create service areas for your own facility" });
    }

    // At least tambonId or villageId must be provided
    if (!tambonId && !villageId) {
      return res
        .status(400)
        .json({ message: "At least Tambon or Village must be specified" });
    }

    // Validate tambon if provided
    if (tambonId) {
      const tambon = await prisma.tambon.findUnique({
        where: { id: Number(tambonId) },
      });
      if (!tambon) {
        return res.status(400).json({ message: "Invalid tambon" });
      }
    }

    // Validate village if provided
    if (villageId) {
      const village = await prisma.village.findUnique({
        where: { id: Number(villageId) },
      });
      if (!village) {
        return res.status(400).json({ message: "Invalid village" });
      }
    }

    // Check for duplicate
    const duplicateCheck = await prisma.serviceArea.findUnique({
      where: {
        facilityId_tambonId_villageId: {
          facilityId: Number(facilityId),
          tambonId: tambonId ? Number(tambonId) : null,
          villageId: villageId ? Number(villageId) : null,
        },
      },
    });

    if (duplicateCheck) {
      // Fetch full details with relations
      const existing = await prisma.serviceArea.findUnique({
        where: { id: duplicateCheck.id },
        include: {
          tambon: { select: { name: true } },
          village: { select: { name: true, moo: true } },
        },
      });

      // Build friendly error message showing what already exists
      let existingArea = "";
      if (existing?.village) {
        existingArea = `หมู่ ${existing.village.moo} ${existing.village.name}`;
      } else if (existing?.tambon) {
        existingArea = `ต.${existing.tambon.name}`;
      }

      return res.status(400).json({
        message: "พื้นที่รับผิดชอบนี้มีอยู่ในระบบแล้ว",
        details: `ไม่สามารถเพิ่ม ${existingArea} ซ้ำได้ กรุณาเลือกพื้นที่อื่น`,
        code: "DUPLICATE_SERVICE_AREA",
      });
    }

    // Create service area
    const serviceArea = await prisma.serviceArea.create({
      data: {
        facilityId: Number(facilityId),
        tambonId: tambonId ? Number(tambonId) : null,
        villageId: villageId ? Number(villageId) : null,
      },
      include: {
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            name: true,
          },
        },
        village: {
          select: {
            id: true,
            name: true,
            moo: true,
          },
        },
      },
    });

    return res.status(201).json(serviceArea);
  } catch (error) {
    console.error("Create service area error:", error);
    return res.status(500).json({ message: "Failed to create service area" });
  }
}

// PUT /api/service-areas/:id - Update service area
export async function updateServiceArea(req, res) {
  try {
    const { id } = req.params;
    const { tambonId, villageId } = req.body;
    const user = req.user;

    // Check service area exists
    const existing = await prisma.serviceArea.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({ message: "Service area not found" });
    }

    // Facility staff/admin can only update their own facility's service areas
    const userRoles = user?.roles || [];
    if (
      (userRoles.includes("FACILITY_STAFF") ||
        userRoles.includes("FACILITY_ADMIN")) &&
      user?.facilityId !== existing.facilityId
    ) {
      return res
        .status(403)
        .json({ message: "You can only update service areas for your own facility" });
    }

    // At least tambonId or villageId must be provided
    if (!tambonId && !villageId) {
      return res
        .status(400)
        .json({ message: "At least Tambon or Village must be specified" });
    }

    // Validate tambon if provided
    if (tambonId) {
      const tambon = await prisma.tambon.findUnique({
        where: { id: Number(tambonId) },
      });
      if (!tambon) {
        return res.status(400).json({ message: "Invalid tambon" });
      }
    }

    // Validate village if provided
    if (villageId) {
      const village = await prisma.village.findUnique({
        where: { id: Number(villageId) },
      });
      if (!village) {
        return res.status(400).json({ message: "Invalid village" });
      }
    }

    // Check for duplicate (excluding current record)
    const duplicateCheck = await prisma.serviceArea.findUnique({
      where: {
        facilityId_tambonId_villageId: {
          facilityId: existing.facilityId,
          tambonId: tambonId ? Number(tambonId) : null,
          villageId: villageId ? Number(villageId) : null,
        },
      },
    });

    if (duplicateCheck && duplicateCheck.id !== Number(id)) {
      // Fetch full details with relations
      const duplicate = await prisma.serviceArea.findUnique({
        where: { id: duplicateCheck.id },
        include: {
          tambon: { select: { name: true } },
          village: { select: { name: true, moo: true } },
        },
      });

      // Build friendly error message showing what already exists
      let existingArea = "";
      if (duplicate?.village) {
        existingArea = `หมู่ ${duplicate.village.moo} ${duplicate.village.name}`;
      } else if (duplicate?.tambon) {
        existingArea = `ต.${duplicate.tambon.name}`;
      }

      return res.status(400).json({
        message: "พื้นที่รับผิดชอบนี้มีอยู่ในระบบแล้ว",
        details: `ไม่สามารถเปลี่ยนเป็น ${existingArea} ซ้ำได้ กรุณาเลือกพื้นที่อื่น`,
        code: "DUPLICATE_SERVICE_AREA",
      });
    }

    // Update service area
    const serviceArea = await prisma.serviceArea.update({
      where: { id: Number(id) },
      data: {
        tambonId: tambonId ? Number(tambonId) : null,
        villageId: villageId ? Number(villageId) : null,
      },
      include: {
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            name: true,
          },
        },
        village: {
          select: {
            id: true,
            name: true,
            moo: true,
          },
        },
      },
    });

    return res.json(serviceArea);
  } catch (error) {
    console.error("Update service area error:", error);
    return res.status(500).json({ message: "Failed to update service area" });
  }
}

// DELETE /api/service-areas/:id - Delete service area
export async function deleteServiceArea(req, res) {
  try {
    const { id } = req.params;
    const user = req.user;

    // Check service area exists
    const serviceArea = await prisma.serviceArea.findUnique({
      where: { id: Number(id) },
    });

    if (!serviceArea) {
      return res.status(404).json({ message: "Service area not found" });
    }

    // Facility staff/admin can only delete their own facility's service areas
    const userRoles = user?.roles || [];
    if (
      (userRoles.includes("FACILITY_STAFF") ||
        userRoles.includes("FACILITY_ADMIN")) &&
      user?.facilityId !== serviceArea.facilityId
    ) {
      return res
        .status(403)
        .json({ message: "You can only delete service areas for your own facility" });
    }

    // Delete service area
    await prisma.serviceArea.delete({
      where: { id: Number(id) },
    });

    return res.json({ message: "Service area deleted successfully" });
  } catch (error) {
    console.error("Delete service area error:", error);
    return res.status(500).json({ message: "Failed to delete service area" });
  }
}
