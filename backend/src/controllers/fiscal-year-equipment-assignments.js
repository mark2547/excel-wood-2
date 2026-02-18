import prisma from "../libs/prisma.js";

// GET /api/fiscal-year-equipment-assignments - List assignments with filters, search, and pagination
export const getFiscalYearEquipmentAssignments = async (req, res) => {
  try {
    const { fiscalYearId, equipmentCategoryId, search, page = 1, limit = 20 } = req.query;

    const where = {};
    const parsedFiscalYearId = parseInt(fiscalYearId);
    const parsedEquipmentCategoryId = parseInt(equipmentCategoryId);
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);

    if (!isNaN(parsedFiscalYearId)) where.fiscalYearId = parsedFiscalYearId;
    if (!isNaN(parsedEquipmentCategoryId)) where.equipmentCategoryId = parsedEquipmentCategoryId;

    // Search by equipment category name
    if (search && search.trim()) {
      where.equipmentCategory = {
        name: {
          contains: search.trim(),
          mode: "insensitive",
        },
      };
    }

    const [data, total] = await Promise.all([
      prisma.fiscalYearEquipmentCategoryAssignment.findMany({
        where,
        include: {
          fiscalYear: {
            select: { id: true, year: true },
          },
          equipmentCategory: {
            select: { id: true, code: true, name: true, unit: true },
          },
        },
        orderBy: { id: "asc" },
        skip: (parsedPage - 1) * parsedLimit,
        take: parsedLimit,
      }),
      prisma.fiscalYearEquipmentCategoryAssignment.count({ where }),
    ]);

    return res.json({
      data,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages: Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    console.error("Get assignments error:", error);
    return res.status(500).json({ error: "Failed to fetch assignments" });
  }
};

// POST /api/fiscal-year-equipment-assignments - Create assignment
export const createFiscalYearEquipmentAssignment = async (req, res) => {
  try {
    const { fiscalYearId, equipmentCategoryId, price } = req.body;

    if (!fiscalYearId || !equipmentCategoryId || price === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check if assignment already exists
    const existing = await prisma.fiscalYearEquipmentCategoryAssignment.findUnique({
      where: {
        fiscalYearId_equipmentCategoryId: {
          fiscalYearId: parseInt(fiscalYearId),
          equipmentCategoryId: parseInt(equipmentCategoryId),
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: "รายการนี้มีอยู่แล้ว" });
    }

    const assignment = await prisma.fiscalYearEquipmentCategoryAssignment.create({
      data: {
        fiscalYearId: parseInt(fiscalYearId),
        equipmentCategoryId: parseInt(equipmentCategoryId),
        price: parseFloat(price),
      },
      include: {
        fiscalYear: true,
        equipmentCategory: true,
      },
    });

    return res.status(201).json(assignment);
  } catch (error) {
    console.error("Create assignment error:", error);
    return res.status(500).json({ error: "Failed to create assignment" });
  }
};

// PATCH /api/fiscal-year-equipment-assignments/:id - Update with cascade
export const updateFiscalYearEquipmentAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { price } = req.body;

    // Transaction: Update assignment + cascade to BOTH AssistanceRequest and PurchaseOrder
    const result = await prisma.$transaction(async (tx) => {
      // STEP 1: Update FiscalYearEquipmentCategoryAssignment
      const assignment = await tx.fiscalYearEquipmentCategoryAssignment.update({
        where: { id: parseInt(id) },
        data: {
          ...(price !== undefined && { price: parseFloat(price) }),
        },
        select: {
          id: true,
          price: true,
          equipmentCategoryId: true,
          fiscalYearId: true,
          fiscalYear: { select: { year: true } },
        },
      });

      // STEP 2: Cascade to AssistanceRequestEquipmentCategory
      const assistanceRequestJunctions = await tx.assistanceRequestEquipmentCategory.findMany({
        where: {
          equipmentCategoryId: assignment.equipmentCategoryId,
          assistanceRequest: {
            fiscalYearId: assignment.fiscalYearId,
          },
        },
        select: { id: true },
      });

      if (assistanceRequestJunctions.length > 0) {
        await tx.assistanceRequestEquipmentCategory.updateMany({
          where: { id: { in: assistanceRequestJunctions.map(r => r.id) } },
          data: { price: assignment.price },
        });
      }

      // STEP 3: Cascade to PurchaseOrderEquipmentCategory
      const purchaseOrderJunctions = await tx.purchaseOrderEquipmentCategory.findMany({
        where: {
          equipmentCategoryId: assignment.equipmentCategoryId,
          purchaseOrder: {
            fiscalYearSnapshot: assignment.fiscalYear.year,
          },
        },
        select: { id: true },
      });

      if (purchaseOrderJunctions.length > 0) {
        await tx.purchaseOrderEquipmentCategory.updateMany({
          where: { id: { in: purchaseOrderJunctions.map(r => r.id) } },
          data: { price: assignment.price },
        });
      }

      return {
        ...assignment,
        cascadeUpdateCount: {
          assistanceRequests: assistanceRequestJunctions.length,
          purchaseOrders: purchaseOrderJunctions.length,
        },
      };
    });

    return res.json({
      data: result,
      message: `Updated successfully. ${result.cascadeUpdateCount.assistanceRequests} assistance request(s), ${result.cascadeUpdateCount.purchaseOrders} purchase order(s) updated.`,
    });
  } catch (error) {
    console.error("Update assignment error:", error);
    return res.status(500).json({ error: "Failed to update assignment" });
  }
};

// DELETE /api/fiscal-year-equipment-assignments/:id - Delete
export const deleteFiscalYearEquipmentAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.fiscalYearEquipmentCategoryAssignment.delete({
      where: { id: parseInt(id) },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Delete assignment error:", error);
    return res.status(500).json({ error: "Failed to delete assignment" });
  }
};