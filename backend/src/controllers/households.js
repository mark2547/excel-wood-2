import prisma from "../libs/prisma.js";

// GET /households - Get all households with filtering, search, and pagination
export async function getAllHouseholds(req, res) {
  try {
    const {
      search = "",
      householdCode,
      citizenId,
      provinceId,
      amphoeId,
      tambonId,
      tambonIds, // Comma-separated tambon IDs for service area filtering
      village,
      page = 1,
      limit,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = limit ? parseInt(limit) : undefined;
    const skip = limitNum ? (pageNum - 1) * limitNum : undefined;

    const where = {};

    // Specific household code filter (exact match)
    if (householdCode) {
      where.householdCode = { contains: householdCode, mode: "insensitive" };
    }

    // Citizen ID filter (search within members)
    if (citizenId) {
      where.members = {
        some: {
          citizenId: { contains: citizenId, mode: "insensitive" }
        }
      };
    }

    // Generic search by household code, house number, or village
    if (search && !householdCode && !citizenId) {
      where.OR = [
        { householdCode: { contains: search, mode: "insensitive" } },
        { houseNo: { contains: search, mode: "insensitive" } },
        { village: { contains: search, mode: "insensitive" } },
      ];
    }

    // Filter by location
    if (provinceId) {
      where.provinceId = parseInt(provinceId);
    }
    if (amphoeId) {
      where.amphoeId = parseInt(amphoeId);
    }
    // Support both single tambonId and multiple tambonIds (for service area)
    if (tambonIds) {
      // tambonIds takes precedence for service area filtering
      const ids = tambonIds.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      if (ids.length > 0) {
        where.tambonId = { in: ids };
      }
    } else if (tambonId) {
      where.tambonId = parseInt(tambonId);
    }
    if (village) {
      where.village = { contains: village, mode: "insensitive" };
    }

    const [total, households] = await Promise.all([
      prisma.household.count({ where }),
      prisma.household.findMany({
        where,
        ...(limitNum !== undefined && { skip }),
        ...(limitNum !== undefined && { take: limitNum }),
        include: {
          headMember: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          members: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              prefixId: true,
              sexId: true,
              ageYears: true,
              ageMonths: true,
              memberOrder: true,
              prefix: {
                select: {
                  id: true,
                  name: true,
                },
              },
              sex: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          province: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          amphoe: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          tambon: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          _count: {
            select: {
              members: true,
            },
          },
        },
        orderBy: { id: "desc" },
      }),
    ]);

    return res.json({
      data: households,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get all households error:", error);
    return res.status(500).json({ message: "Failed to fetch households" });
  }
}

// GET /households/recent - Get recent households (dashboard widget)
export async function getRecentHouseholds(req, res) {
  try {
    const {
      amphoeId,
      tambonId,
      search = "",
      limit = 20,
    } = req.query;

    const limitNum = Math.min(parseInt(limit), 100); // Max 100

    const where = {};

    // Filter by location
    if (amphoeId) {
      where.amphoeId = parseInt(amphoeId);
    }
    if (tambonId) {
      where.tambonId = parseInt(tambonId);
    }

    // Search by household code or citizen ID (in members)
    if (search && search.trim()) {
      const searchTerm = search.trim();
      // Check if search looks like a citizen ID (numeric)
      const isCitizenId = /^\d+$/.test(searchTerm);

      if (isCitizenId) {
        // Search by citizen ID in members
        where.members = {
          some: {
            citizenId: { contains: searchTerm, mode: "insensitive" }
          }
        };
      } else {
        // Search by household code
        where.householdCode = { contains: searchTerm, mode: "insensitive" };
      }
    }

    const households = await prisma.household.findMany({
      where,
      take: limitNum,
      include: {
        members: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
          },
          take: 1, // Get first member as head
        },
        province: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        amphoe: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
      orderBy: { id: "desc" },
    });

    return res.json({ data: households });
  } catch (error) {
    console.error("Get recent households error:", error);
    return res.status(500).json({ message: "Failed to fetch recent households" });
  }
}

// GET /households/:id - Get household by ID
export async function getHouseholdById(req, res) {
  try {
    const { id } = req.params;

    const household = await prisma.household.findUnique({
      where: { id: parseInt(id) },
      include: {
        headMember: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
            phone: true,
            prefix: {
              select: {
                id: true,
                name: true,
              },
            },
            sex: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        members: {
          include: {
            prefix: {
              select: {
                id: true,
                name: true,
              },
            },
            sex: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            memberOrder: "asc",
          },
        },
        province: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        amphoe: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });

    if (!household) {
      return res.status(404).json({ message: "Household not found" });
    }

    return res.json(household);
  } catch (error) {
    console.error("Get household by ID error:", error);
    return res.status(500).json({ message: "Failed to fetch household" });
  }
}

// POST /households - Create a new household
export async function createHousehold(req, res) {
  try {
    const {
      householdCode,
      houseNo,
      moo,
      zipCode,
      photoUrl,
      alley,
      road,
      village,
      tambonId,
      amphoeId,
      provinceId,
      lat,
      lng,
    } = req.body;

    // Use householdCode from user input, or generate one if not provided
    const finalHouseholdCode = householdCode || `HH${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 1000)}`;

    // Check if householdCode already exists
    const existingHousehold = await prisma.household.findUnique({
      where: { householdCode: finalHouseholdCode },
      select: { id: true, householdCode: true },
    });

    if (existingHousehold) {
      return res.status(400).json({
        message: "รหัสครัวเรือนนี้ถูกใช้งานแล้ว กรุณาใช้รหัสอื่น",
        field: "householdCode",
      });
    }

    // Create household
    const household = await prisma.household.create({
      data: {
        householdCode: finalHouseholdCode,
        houseNo: houseNo || null,
        moo: moo || null,
        zipCode: zipCode || null,
        photoUrl: photoUrl || null,
        alley: alley || null,
        road: road || null,
        village: village || null,
        tambonId: tambonId ? parseInt(tambonId) : null,
        amphoeId: amphoeId ? parseInt(amphoeId) : null,
        provinceId: provinceId ? parseInt(provinceId) : null,
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
      },
      include: {
        province: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        amphoe: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });

    return res.status(201).json(household);
  } catch (error) {
    console.error("Create household error:", error);
    return res.status(500).json({
      message: error.message || "Failed to create household",
    });
  }
}

// PUT /households/:id - Update a household
export async function updateHousehold(req, res) {
  try {
    const { id } = req.params;
    const {
      houseNo,
      moo,
      zipCode,
      photoUrl,
      alley,
      road,
      village,
      tambonId,
      amphoeId,
      provinceId,
      lat,
      lng,
      headMemberId,
    } = req.body;

    // Check if household exists
    const existingHousehold = await prisma.household.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingHousehold) {
      return res.status(404).json({ message: "Household not found" });
    }

    // If headMemberId is provided, verify the member exists and belongs to this household
    if (headMemberId !== undefined && headMemberId !== null) {
      const member = await prisma.member.findUnique({
        where: { id: parseInt(headMemberId) },
      });

      if (!member) {
        return res.status(404).json({ message: "Head member not found" });
      }

      if (member.householdId !== parseInt(id)) {
        return res.status(400).json({
          message: "Head member must belong to this household",
        });
      }
    }

    // Build update data
    const updateData = {};

    if (houseNo !== undefined) updateData.houseNo = houseNo || null;
    if (moo !== undefined) updateData.moo = moo || null;
    if (zipCode !== undefined) updateData.zipCode = zipCode || null;
    if (photoUrl !== undefined) updateData.photoUrl = photoUrl || null;
    if (alley !== undefined) updateData.alley = alley || null;
    if (road !== undefined) updateData.road = road || null;
    if (village !== undefined) updateData.village = village || null;
    if (tambonId !== undefined)
      updateData.tambonId = tambonId ? parseInt(tambonId) : null;
    if (amphoeId !== undefined)
      updateData.amphoeId = amphoeId ? parseInt(amphoeId) : null;
    if (provinceId !== undefined)
      updateData.provinceId = provinceId ? parseInt(provinceId) : null;
    if (lat !== undefined) updateData.lat = lat ? parseFloat(lat) : null;
    if (lng !== undefined) updateData.lng = lng ? parseFloat(lng) : null;
    if (headMemberId !== undefined)
      updateData.headMemberId = headMemberId ? parseInt(headMemberId) : null;

    // Update household
    const updatedHousehold = await prisma.household.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        headMember: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            prefix: {
              select: {
                name: true,
              },
            },
          },
        },
        province: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        amphoe: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        tambon: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });

    return res.json(updatedHousehold);
  } catch (error) {
    console.error("Update household error:", error);
    return res.status(500).json({
      message: error.message || "Failed to update household",
    });
  }
}

// DELETE /households/:id - Delete a household
export async function deleteHousehold(req, res) {
  try {
    const { id } = req.params;

    // Check if household exists
    const existingHousehold = await prisma.household.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: {
            members: true,
            surveys: true,
          },
        },
      },
    });

    if (!existingHousehold) {
      return res.status(404).json({ message: "Household not found" });
    }

    // Check if household has members
    if (existingHousehold._count.members > 0) {
      return res.status(400).json({
        message:
          "Cannot delete household with existing members. Please delete all members first.",
      });
    }

    // Check if household has surveys
    if (existingHousehold._count.surveys > 0) {
      return res.status(400).json({
        message: "Cannot delete household with existing surveys.",
      });
    }

    // Delete household
    await prisma.household.delete({
      where: { id: parseInt(id) },
    });

    return res.json({ message: "Household deleted successfully" });
  } catch (error) {
    console.error("Delete household error:", error);
    return res.status(500).json({
      message: error.message || "Failed to delete household",
    });
  }
}
