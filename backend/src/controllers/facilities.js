import prisma from "../libs/prisma.js";

// GET /facilities - List all facilities with search and pagination
export async function getFacilities(req, res) {
  try {
    const { search = "", amphoe, page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    // Search by facility name or code
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
      ];
    }

    // Filter by amphoe - query amphoe ID first, then filter by ID
    if (amphoe) {
      // Find amphoe by name first
      const amphoeRecord = await prisma.amphoe.findFirst({
        where: { name: amphoe },
        select: { id: true },
      });

      if (amphoeRecord) {
        where.amphoeId = amphoeRecord.id;
      } else {
        // If amphoe not found, return no results
        where.amphoeId = -1;
      }
    }

    // Get total count for pagination
    const total = await prisma.facility.count({ where });

    // Get facilities with equipment count
    const facilities = await prisma.facility.findMany({
      where,
      skip,
      take: limitNum,
      include: {
        amphoe: true,
        tambon: true,
        serviceAreas: {
          include: {
            tambon: true,
            village: true,
          },
        },
        _count: {
          select: { equipment: true },
        },
      },
      orderBy: { id: "desc" },
    });

    return res.json({
      data: facilities,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get facilities error:", error);
    return res.status(500).json({ message: "Failed to fetch facilities" });
  }
}

// GET /facilities/:id - Get facility by ID with equipment
export async function getFacilityById(req, res) {
  try {
    const { id } = req.params;
    const user = req.user;

    // Facility staff/admin can only view their own facility
    // Central admin can view any facility
    const userRoles = user?.roles || [];
    if (
      (userRoles.includes("FACILITY_STAFF") ||
        userRoles.includes("FACILITY_ADMIN")) &&
      user?.facilityId !== Number(id)
    ) {
      return res
        .status(403)
        .json({ message: "You can only view your own facility" });
    }

    const facility = await prisma.facility.findUnique({
      where: { id: Number(id) },
      include: {
        province: true,
        amphoe: true,
        tambon: true,
        serviceAreas: {
          include: {
            tambon: true,
            village: true,
          },
        },
        users: {
          select: {
            id: true,
            fname: true,
            lname: true,
            position: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        _count: {
          select: {
            equipment: true,
            users: true,
            serviceAreas: true,
          },
        },
      },
    });

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    return res.json(facility);
  } catch (error) {
    console.error("Get facility by ID error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// GET /facilities/stats - Get statistics
export async function getFacilityStats(_req, res) {
  try {
    const [facilityCount, equipmentCount] = await Promise.all([
      prisma.facility.count(),
      prisma.equipment.count(),
    ]);

    return res.json({
      facilities: facilityCount,
      equipment: equipmentCount,
    });
  } catch (error) {
    console.error("Get facility stats error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// POST /facilities - Create new facility
export async function createFacility(req, res) {
  try {
    // Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "Request body is required" });
    }

    const { name, code, amphoeId, tambonId, latitude, longitude } = req.body;

    // Auto-get Sakon Nakhon province
    const sakonNakhon = await prisma.province.findFirst({
      where: { name: { equals: "สกลนคร", mode: "insensitive" } },
    });

    if (!sakonNakhon) {
      return res
        .status(500)
        .json({ message: "Default province (สกลนคร) not found" });
    }

    // Validation
    if (!name || !amphoeId) {
      return res.status(400).json({ message: "Name and Amphoe are required" });
    }

    // Validate amphoe belongs to Sakon Nakhon
    const amphoe = await prisma.amphoe.findFirst({
      where: { id: Number(amphoeId), provinceId: sakonNakhon.id },
    });
    if (!amphoe) {
      return res
        .status(400)
        .json({ message: "Invalid amphoe for Sakon Nakhon province" });
    }

    // Validate tambon if provided
    if (tambonId) {
      const tambon = await prisma.tambon.findFirst({
        where: { id: Number(tambonId), amphoeId: Number(amphoeId) },
      });
      if (!tambon) {
        return res
          .status(400)
          .json({ message: "Tambon does not belong to the selected amphoe" });
      }
    }

    // Validate coordinates
    if (latitude !== undefined && latitude !== null && latitude !== "") {
      const lat = parseFloat(latitude);
      if (isNaN(lat) || lat < -90 || lat > 90) {
        return res
          .status(400)
          .json({ message: "Invalid latitude (must be between -90 and 90)" });
      }
    }
    if (longitude !== undefined && longitude !== null && longitude !== "") {
      const lng = parseFloat(longitude);
      if (isNaN(lng) || lng < -180 || lng > 180) {
        return res
          .status(400)
          .json({
            message: "Invalid longitude (must be between -180 and 180)",
          });
      }
    }

    // Create facility
    const facility = await prisma.facility.create({
      data: {
        name,
        code: code || null,
        provinceId: sakonNakhon.id,
        amphoeId: Number(amphoeId),
        tambonId: tambonId ? Number(tambonId) : null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
      include: {
        province: true,
        amphoe: true,
        tambon: true,
      },
    });

    return res.status(201).json(facility);
  } catch (error) {
    console.error("Create facility error:", error);

    // Handle unique constraint violation on code
    if (error.code === "P2002" && error.meta?.target?.includes("code")) {
      return res.status(400).json({ message: "รหัสสถานพยาบาลนี้มีอยู่ในระบบแล้ว" });
    }

    return res.status(500).json({ message: "Failed to create facility" });
  }
}

// PUT /facilities/:id - Update facility
export async function updateFacility(req, res) {
  try {
    const { id } = req.params;

    // Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "Request body is required" });
    }

    const { name, code, amphoeId, tambonId, latitude, longitude } = req.body;

    // Check facility exists
    const existing = await prisma.facility.findUnique({
      where: { id: Number(id) },
    });
    if (!existing) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // Auto-get Sakon Nakhon province
    const sakonNakhon = await prisma.province.findFirst({
      where: { name: { equals: "สกลนคร", mode: "insensitive" } },
    });

    if (!sakonNakhon) {
      return res
        .status(500)
        .json({ message: "Default province (สกลนคร) not found" });
    }

    // Validation
    if (!name || !amphoeId) {
      return res.status(400).json({ message: "Name and Amphoe are required" });
    }

    const amphoe = await prisma.amphoe.findFirst({
      where: { id: Number(amphoeId), provinceId: sakonNakhon.id },
    });
    if (!amphoe) {
      return res
        .status(400)
        .json({ message: "Invalid amphoe for Sakon Nakhon province" });
    }

    if (tambonId) {
      const tambon = await prisma.tambon.findFirst({
        where: { id: Number(tambonId), amphoeId: Number(amphoeId) },
      });
      if (!tambon) {
        return res
          .status(400)
          .json({ message: "Tambon does not belong to the selected amphoe" });
      }
    }

    if (latitude !== undefined && latitude !== null && latitude !== "") {
      const lat = parseFloat(latitude);
      if (isNaN(lat) || lat < -90 || lat > 90) {
        return res.status(400).json({ message: "Invalid latitude" });
      }
    }
    if (longitude !== undefined && longitude !== null && longitude !== "") {
      const lng = parseFloat(longitude);
      if (isNaN(lng) || lng < -180 || lng > 180) {
        return res.status(400).json({ message: "Invalid longitude" });
      }
    }

    // Check if code already exists in another facility
    if (code && code !== existing.code) {
      const duplicateCode = await prisma.facility.findFirst({
        where: {
          code,
          id: { not: Number(id) },
        },
      });
      if (duplicateCode) {
        return res.status(400).json({ message: "รหัสสถานพยาบาลนี้มีอยู่ในระบบแล้ว" });
      }
    }

    // Update facility
    const facility = await prisma.facility.update({
      where: { id: Number(id) },
      data: {
        name,
        code: code || null,
        provinceId: sakonNakhon.id,
        amphoeId: Number(amphoeId),
        tambonId: tambonId ? Number(tambonId) : null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      },
      include: {
        province: true,
        amphoe: true,
        tambon: true,
      },
    });

    return res.json(facility);
  } catch (error) {
    console.error("Update facility error:", error);

    // Handle unique constraint violation on code
    if (error.code === "P2002" && error.meta?.target?.includes("code")) {
      return res.status(400).json({ message: "รหัส รพ.สต. นี้มีอยู่ในระบบแล้ว" });
    }

    return res.status(500).json({ message: "Failed to update facility" });
  }
}
