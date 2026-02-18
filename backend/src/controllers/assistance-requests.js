import prisma from "../libs/prisma.js";

// GET /api/patients/search
// Query params: search (citizenId), facilityId, page, limit
export async function searchPatients(req, res) {
  try {
    const { search, facilityId, page = 1, limit = 20 } = req.query;

    // Determine facility's amphoe for filtering
    const targetFacilityId = facilityId ? Number(facilityId) : req.user.facilityId;
    const facility = targetFacilityId ? await prisma.facility.findUnique({
      where: { id: targetFacilityId },
      select: { amphoeId: true }
    }) : null;

    // Build where clause
    const where = {};
    if (facility?.amphoeId) {
      where.amphoeId = facility.amphoeId;
    }
    if (search?.trim()) {
      where.citizenId = { contains: search.trim() };
    }

    // Query members directly with their latest patient survey answers
    const members = await prisma.member.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        citizenId: true,
        birthDate: true,
        phone: true,
        moo: true,
        village: true,
        prefix: { select: { id: true, name: true } },
        sex: { select: { id: true, name: true } },
        amphoe: { select: { id: true, name: true } },
        tambon: { select: { id: true, name: true } },
        surveys: {
          where: { NOT: { patientTypeId: 1 } },
          select: {
            patientType: { select: { id: true, name: true } },
            disabilityType: { select: { id: true, name: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: { citizenId: 'asc' }
    });

    // Flatten: extract first survey (latest) as single object
    const formattedMembers = members.map(member => ({
      ...member,
      survey: member.surveys[0] || null
    }));

    // Debug: log first member's survey
    if (members.length > 0) {
      console.log('[searchPatients] First member:', {
        id: members[0].id,
        name: members[0].firstName,
        citizenId: members[0].citizenId,
        surveysCount: members[0].surveys.length,
        survey: members[0].surveys[0] || null
      });
    }

    // Apply pagination
    const offset = (Number(page) - 1) * Number(limit);
    const paginatedMembers = formattedMembers.slice(offset, offset + Number(limit));

    return res.json({
      data: paginatedMembers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: formattedMembers.length,
        totalPages: Math.ceil(formattedMembers.length / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error searching patients:', error);
    return res.status(500).json({ error: 'Failed to search patients' });
  }
}

// POST /api/assistance-requests
export async function createAssistanceRequest(req, res) {
  try {
    const { patientId, fiscalYearId, equipmentCategories = [], materials = [] } = req.body;
    const facilityId = req.user.facilityId;
    const facilityStaffId = req.user.id;

    // Validate required fields
    if (!patientId || !fiscalYearId) {
      return res.status(400).json({ error: "Patient ID and Fiscal Year ID are required" });
    }

    if (equipmentCategories.length === 0 && materials.length === 0) {
      return res.status(400).json({ error: "At least one equipment or material is required" });
    }

    // Use transaction for all-or-nothing operation
    const result = await prisma.$transaction(async (tx) => {
      // Get fiscal year for snapshot
      const fiscalYear = await tx.fiscalYear.findUnique({
        where: { id: Number(fiscalYearId) }
      });

      if (!fiscalYear) {
        throw new Error("Fiscal year not found");
      }

      // Get facility code for generating request code
      const facility = await tx.facility.findUnique({
        where: { id: Number(facilityId) },
        select: { code: true }
      });

      if (!facility || !facility.code) {
        throw new Error("Facility code is required");
      }

      // Trim facility code to remove any whitespace
      const facilityCode = facility.code.trim();

      // Count existing requests for this facility + fiscal year to generate running number
      const existingCount = await tx.assistanceRequest.count({
        where: {
          facilityId: Number(facilityId),
          fiscalYearId: Number(fiscalYearId),
        },
      });

      // Running number: 3 digits (001, 002, etc.)
      const runningNumberValue = (existingCount + 1).toString().padStart(3, '0');

      // Fiscal year: last 2 digits (e.g., "52568" -> "68")
      const fiscalYearShort = fiscalYear.year.toString().slice(-2);

      // Generate request code: facility code + running number + fiscal year (e.g., "0546300168")
      const requestCode = `${facilityCode}${runningNumberValue}${fiscalYearShort}`;

      // Prepare junction data for equipment categories WITH price
      const equipmentCategoriesData = await Promise.all(
        equipmentCategories.map(async (cat) => {
          const assignment = await tx.fiscalYearEquipmentCategoryAssignment.findUnique({
            where: { id: Number(cat.assignmentId) },
            select: { equipmentCategoryId: true, price: true }
          });
          return {
            equipmentCategoryId: assignment.equipmentCategoryId,
            quantity: Number(cat.quantity),
            price: assignment.price // Hard copy price from FiscalYearAssignment
          };
        })
      );

      // Prepare junction data for materials WITH price
      const materialsData = await Promise.all(
        materials.map(async (mat) => {
          const assignment = await tx.fiscalYearMaterialAssignment.findUnique({
            where: { id: Number(mat.assignmentId) },
            select: { materialId: true, price: true }
          });
          return {
            materialId: assignment.materialId,
            quantity: Number(mat.quantity),
            price: assignment.price // Hard copy price from FiscalYearAssignment
          };
        })
      );

      // Create assistance request with nested creates
      const assistanceRequest = await tx.assistanceRequest.create({
        data: {
          code: requestCode,
          runningNumber: runningNumberValue,
          facilityId: Number(facilityId),
          fiscalYearId: Number(fiscalYearId),
          patientId: Number(patientId),
          facilityStaffId: Number(facilityStaffId),
          fiscalYearSnapshot: fiscalYear.year,
          assistanceRequestEquipmentCategories: {
            create: equipmentCategoriesData
          },
          assistanceRequestMaterials: {
            create: materialsData
          }
        },
        include: {
          patient: {
            include: { prefix: true }
          },
          facility: { include: { amphoe: true } },
          facilityStaff: true,
          fiscalYear: true,
          assistanceRequestEquipmentCategories: {
            include: { equipmentCategory: true }
          },
          assistanceRequestMaterials: {
            include: { material: true }
          }
        }
      });

      return assistanceRequest;
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error("Error creating assistance request:", error);
    return res.status(500).json({ error: error.message || "Failed to create assistance request" });
  }
}

// GET /api/assistance-requests
export async function getAllAssistanceRequests(req, res) {
  try {
    const { fiscalYearId, page = 1, limit = 10 } = req.query;

    const where = {};

    if (fiscalYearId) {
      where.fiscalYearId = Number(fiscalYearId);
    }

    // Facility staff can only see their facility's requests
    if (req.user.roles.includes("FACILITY_STAFF")) {
      where.facilityId = req.user.facilityId;
    }

    const [data, total] = await Promise.all([
      prisma.assistanceRequest.findMany({
        where,
        include: {
          patient: {
            include: { prefix: true }
          },
          facility: { include: { amphoe: true } },
          facilityStaff: true,
          fiscalYear: true,
          assistanceRequestEquipmentCategories: {
            include: { equipmentCategory: true }
          },
          assistanceRequestMaterials: {
            include: { material: true }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit)
      }),
      prisma.assistanceRequest.count({ where })
    ]);

    return res.json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Error getting assistance requests:", error);
    return res.status(500).json({ error: "Failed to get assistance requests" });
  }
}

// GET /api/assistance-requests/search-by-code/:code
export async function getAssistanceRequestByCode(req, res) {
  try {
    const { code } = req.params;

    if (!code) {
      return res.status(404).json({ error: "Assistance request not found" });
    }

    const assistanceRequest = await prisma.assistanceRequest.findUnique({
      where: { code: code.trim() },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
            birthDate: true,
            phone: true,
            moo: true,
            village: true,
            prefix: {
              select: {
                id: true,
                name: true,
              }
            },
            sex: {
              select: {
                id: true,
                name: true,
              }
            },
            amphoe: {
              select: {
                id: true,
                name: true,
              }
            },
            tambon: {
              select: {
                id: true,
                name: true,
              }
            },
            surveys: {
              select: {
                patientType: {
                  select: {
                    id: true,
                    name: true,
                  }
                },
                disabilityType: {
                  select: {
                    id: true,
                    name: true,
                  }
                }
              },
              orderBy: { createdAt: "desc" },
              take: 1
            }
          }
        },
        facility: { include: { amphoe: true } },
        facilityStaff: true,
        fiscalYear: true,
        assistanceRequestEquipmentCategories: {
          include: { equipmentCategory: true }
        },
        assistanceRequestMaterials: {
          include: { material: true }
        }
      }
    });

    if (!assistanceRequest) {
      return res.status(404).json({ error: "Assistance request not found" });
    }

    // Fetch fiscal year equipment assignments to get assignmentIds
    const equipmentAssignments = await prisma.fiscalYearEquipmentCategoryAssignment.findMany({
      where: {
        fiscalYearId: assistanceRequest.fiscalYearId,
        equipmentCategoryId: {
          in: assistanceRequest.assistanceRequestEquipmentCategories.map(
            (item) => item.equipmentCategoryId
          ),
        },
      },
      select: {
        id: true,
        equipmentCategoryId: true,
      },
    });

    // Create a map for quick lookup
    const equipmentAssignmentMap = new Map(
      equipmentAssignments.map((a) => [a.equipmentCategoryId, a.id])
    );

    // Fetch fiscal year material assignments to get assignmentIds
    const materialAssignments = await prisma.fiscalYearMaterialAssignment.findMany({
      where: {
        fiscalYearId: assistanceRequest.fiscalYearId,
        materialId: {
          in: assistanceRequest.assistanceRequestMaterials.map(
            (item) => item.materialId
          ),
        },
      },
      select: {
        id: true,
        materialId: true,
      },
    });

    // Create a map for quick lookup
    const materialAssignmentMap = new Map(
      materialAssignments.map((a) => [a.materialId, a.id])
    );

    // Add assignmentId to each item
    const response = {
      ...assistanceRequest,
      assistanceRequestEquipmentCategories: assistanceRequest.assistanceRequestEquipmentCategories.map((item) => ({
        ...item,
        assignmentId: equipmentAssignmentMap.get(item.equipmentCategoryId),
      })),
      assistanceRequestMaterials: assistanceRequest.assistanceRequestMaterials.map((item) => ({
        ...item,
        assignmentId: materialAssignmentMap.get(item.materialId),
      })),
    };

    return res.json({ data: response });
  } catch (error) {
    console.error("Error getting assistance request by code:", error);
    return res.status(500).json({ error: "Failed to get assistance request" });
  }
}

// PATCH /api/assistance-requests/:id/equipment-categories/:categoryId
export async function updateAssistanceRequestEquipmentCategory(req, res) {
  try {
    const { id, categoryId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || quantity === null) {
      return res.status(400).json({ error: "Quantity is required" });
    }

    // Validate that the equipment category belongs to this assistance request
    const junctionRecord = await prisma.assistanceRequestEquipmentCategory.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!junctionRecord) {
      return res.status(404).json({ error: "Equipment category not found" });
    }

    if (junctionRecord.assistanceRequestId !== Number(id)) {
      return res.status(403).json({ error: "Equipment category does not belong to this assistance request" });
    }

    const updated = await prisma.assistanceRequestEquipmentCategory.update({
      where: { id: Number(categoryId) },
      data: { quantity: Number(quantity) },
      include: {
        equipmentCategory: true,
        assistanceRequest: {
          select: { code: true }
        }
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error("Error updating assistance request equipment category:", error);
    return res.status(500).json({ error: "Failed to update equipment category" });
  }
}

// PATCH /api/assistance-requests/:id/materials/:materialId
export async function updateAssistanceRequestMaterial(req, res) {
  try {
    const { id, materialId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || quantity === null) {
      return res.status(400).json({ error: "Quantity is required" });
    }

    // Validate that the material belongs to this assistance request
    const junctionRecord = await prisma.assistanceRequestMaterial.findUnique({
      where: { id: Number(materialId) }
    });

    if (!junctionRecord) {
      return res.status(404).json({ error: "Material not found" });
    }

    if (junctionRecord.assistanceRequestId !== Number(id)) {
      return res.status(403).json({ error: "Material does not belong to this assistance request" });
    }

    const updated = await prisma.assistanceRequestMaterial.update({
      where: { id: Number(materialId) },
      data: { quantity: Number(quantity) },
      include: {
        material: true,
        assistanceRequest: {
          select: { code: true }
        }
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error("Error updating assistance request material:", error);
    return res.status(500).json({ error: "Failed to update material" });
  }
}

// DELETE /api/assistance-requests/:id/equipment-categories/:categoryId
export async function deleteAssistanceRequestEquipmentCategory(req, res) {
  try {
    const { id, categoryId } = req.params;

    // Validate that the equipment category belongs to this assistance request
    const junctionRecord = await prisma.assistanceRequestEquipmentCategory.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!junctionRecord) {
      return res.status(404).json({ error: "Equipment category not found" });
    }

    if (junctionRecord.assistanceRequestId !== Number(id)) {
      return res.status(403).json({ error: "Equipment category does not belong to this assistance request" });
    }

    await prisma.assistanceRequestEquipmentCategory.delete({
      where: { id: Number(categoryId) }
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting assistance request equipment category:", error);
    return res.status(500).json({ error: "Failed to delete equipment category" });
  }
}

// DELETE /api/assistance-requests/:id/materials/:materialId
export async function deleteAssistanceRequestMaterial(req, res) {
  try {
    const { id, materialId } = req.params;

    // Validate that the material belongs to this assistance request
    const junctionRecord = await prisma.assistanceRequestMaterial.findUnique({
      where: { id: Number(materialId) }
    });

    if (!junctionRecord) {
      return res.status(404).json({ error: "Material not found" });
    }

    if (junctionRecord.assistanceRequestId !== Number(id)) {
      return res.status(403).json({ error: "Material does not belong to this assistance request" });
    }

    await prisma.assistanceRequestMaterial.delete({
      where: { id: Number(materialId) }
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Error deleting assistance request material:", error);
    return res.status(500).json({ error: "Failed to delete material" });
  }
}

// PUT /api/assistance-requests/:id
export async function updateAssistanceRequest(req, res) {
  try {
    const { id } = req.params;
    const { patientId, equipmentCategories = [], materials = [] } = req.body;

    // Use transaction for all-or-nothing operation
    const result = await prisma.$transaction(async (tx) => {
      // Check if assistance request exists
      const existing = await tx.assistanceRequest.findUnique({
        where: { id: Number(id) }
      });

      if (!existing) {
        throw new Error("Assistance request not found");
      }

      // Delete existing equipment categories and materials
      await tx.assistanceRequestEquipmentCategory.deleteMany({
        where: { assistanceRequestId: Number(id) }
      });

      await tx.assistanceRequestMaterial.deleteMany({
        where: { assistanceRequestId: Number(id) }
      });

      // Prepare junction data for equipment categories WITH price
      const equipmentCategoriesData = await Promise.all(
        equipmentCategories.map(async (cat) => {
          const assignment = await tx.fiscalYearEquipmentCategoryAssignment.findUnique({
            where: { id: Number(cat.assignmentId) },
            select: { equipmentCategoryId: true, price: true }
          });
          return {
            equipmentCategoryId: assignment.equipmentCategoryId,
            quantity: Number(cat.quantity),
            price: assignment.price // Hard copy price from FiscalYearAssignment
          };
        })
      );

      // Prepare junction data for materials WITH price
      const materialsData = await Promise.all(
        materials.map(async (mat) => {
          const assignment = await tx.fiscalYearMaterialAssignment.findUnique({
            where: { id: Number(mat.assignmentId) },
            select: { materialId: true, price: true }
          });
          return {
            materialId: assignment.materialId,
            quantity: Number(mat.quantity),
            price: assignment.price // Hard copy price from FiscalYearAssignment
          };
        })
      );

      // Update assistance request with new equipment and materials
      const assistanceRequest = await tx.assistanceRequest.update({
        where: { id: Number(id) },
        data: {
          patientId: patientId ? Number(patientId) : existing.patientId,
          assistanceRequestEquipmentCategories: {
            create: equipmentCategoriesData
          },
          assistanceRequestMaterials: {
            create: materialsData
          }
        },
        include: {
          patient: {
            include: { prefix: true }
          },
          facility: { include: { amphoe: true } },
          facilityStaff: true,
          fiscalYear: true,
          assistanceRequestEquipmentCategories: {
            include: { equipmentCategory: true }
          },
          assistanceRequestMaterials: {
            include: { material: true }
          }
        }
      });

      return assistanceRequest;
    });

    return res.json({
      data: result,
      message: "Updated successfully"
    });
  } catch (error) {
    console.error("Error updating assistance request:", error);
    return res.status(500).json({ error: error.message || "Failed to update assistance request" });
  }
}

// GET /api/assistance-requests/summary
// Query params: fiscalYearId, facilityId
export async function getAssistanceRequestsSummary(req, res) {
  try {
    const { fiscalYearId, facilityId } = req.query;

    if (!fiscalYearId || !facilityId) {
      return res.status(400).json({ error: "fiscalYearId and facilityId are required" });
    }

    // Get all assistance requests for this fiscal year + facility
    const assistanceRequests = await prisma.assistanceRequest.findMany({
      where: {
        fiscalYearId: Number(fiscalYearId),
        facilityId: Number(facilityId),
      },
      include: {
        assistanceRequestEquipmentCategories: {
          include: {
            equipmentCategory: true,
          },
        },
        assistanceRequestMaterials: {
          include: {
            material: true,
          },
        },
      },
    });

    // Aggregate equipment categories by summing quantities
    const equipmentCategoryMap = new Map();
    for (const request of assistanceRequests) {
      for (const item of request.assistanceRequestEquipmentCategories) {
        const existing = equipmentCategoryMap.get(item.equipmentCategoryId);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          equipmentCategoryMap.set(item.equipmentCategoryId, {
            id: item.equipmentCategoryId,
            name: item.equipmentCategory.name,
            quantity: item.quantity,
          });
        }
      }
    }

    // Aggregate materials by summing quantities
    const materialMap = new Map();
    for (const request of assistanceRequests) {
      for (const item of request.assistanceRequestMaterials) {
        const existing = materialMap.get(item.materialId);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          materialMap.set(item.materialId, {
            id: item.materialId,
            name: item.material.name,
            quantity: item.quantity,
          });
        }
      }
    }

    const equipmentCategories = Array.from(equipmentCategoryMap.values());
    const materials = Array.from(materialMap.values());

    return res.json({
      data: {
        equipmentCategories,
        materials,
        count: assistanceRequests.length,
      },
    });
  } catch (error) {
    console.error("Error getting assistance requests summary:", error);
    return res.status(500).json({ error: "Failed to get summary" });
  }
}
