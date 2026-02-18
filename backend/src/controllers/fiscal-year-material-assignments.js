import prisma from "../libs/prisma.js";

// GET /api/fiscal-year-material-assignments - List assignments with filters, search, and pagination
export const getFiscalYearMaterialAssignments = async (req, res) => {
  try {
    const { fiscalYearId, materialId, search, page = 1, limit = 20 } = req.query;

    const where = {};
    const parsedFiscalYearId = parseInt(fiscalYearId);
    const parsedMaterialId = parseInt(materialId);
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);

    if (!isNaN(parsedFiscalYearId)) where.fiscalYearId = parsedFiscalYearId;
    if (!isNaN(parsedMaterialId)) where.materialId = parsedMaterialId;

    // Search by material name
    if (search && search.trim()) {
      where.material = {
        name: {
          contains: search.trim(),
          mode: "insensitive",
        },
      };
    }

    const [data, total] = await Promise.all([
      prisma.fiscalYearMaterialAssignment.findMany({
        where,
        include: {
          fiscalYear: {
            select: { id: true, year: true },
          },
          material: {
            select: { id: true, name: true, unit: true },
          },
        },
        orderBy: { id: "asc" },
        skip: (parsedPage - 1) * parsedLimit,
        take: parsedLimit,
      }),
      prisma.fiscalYearMaterialAssignment.count({ where }),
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
    console.error("Get material assignments error:", error);
    return res.status(500).json({ error: "Failed to fetch assignments" });
  }
};

// POST - Create (with price + assignedQuantity)
export const createFiscalYearMaterialAssignment = async (req, res) => {
  try {
    const { fiscalYearId, materialId, price, assignedQuantity } = req.body;

    if (!fiscalYearId || !materialId || price === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await prisma.fiscalYearMaterialAssignment.findUnique({
      where: {
        fiscalYearId_materialId: {
          fiscalYearId: parseInt(fiscalYearId),
          materialId: parseInt(materialId),
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: "รายการนี้มีอยู่แล้ว" });
    }

    const assignment = await prisma.fiscalYearMaterialAssignment.create({
      data: {
        fiscalYearId: parseInt(fiscalYearId),
        materialId: parseInt(materialId),
        price: parseFloat(price),
        assignedQuantity: assignedQuantity ? parseInt(assignedQuantity) : 0,
      },
      include: {
        fiscalYear: true,
        material: true,
      },
    });

    return res.status(201).json(assignment);
  } catch (error) {
    console.error("Create material assignment error:", error);
    return res.status(500).json({ error: "Failed to create assignment" });
  }
};

// PATCH - Update (price + assignedQuantity) with cascade to BOTH AssistanceRequest and PurchaseOrder
export const updateFiscalYearMaterialAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { price, assignedQuantity } = req.body;

    // Transaction: Update assignment + cascade to BOTH AssistanceRequest and PurchaseOrder
    const result = await prisma.$transaction(async (tx) => {
      // STEP 1: Update FiscalYearMaterialAssignment
      const assignment = await tx.fiscalYearMaterialAssignment.update({
        where: { id: parseInt(id) },
        data: {
          ...(price !== undefined && { price: parseFloat(price) }),
          ...(assignedQuantity !== undefined && { assignedQuantity: parseInt(assignedQuantity) }),
        },
        select: {
          id: true,
          price: true,
          materialId: true,
          fiscalYearId: true,
          fiscalYear: { select: { year: true } },
        },
      });

      // STEP 2: Cascade to AssistanceRequestMaterial
      const assistanceRequestJunctions = await tx.assistanceRequestMaterial.findMany({
        where: {
          materialId: assignment.materialId,
          assistanceRequest: {
            fiscalYearId: assignment.fiscalYearId,
          },
        },
        select: { id: true },
      });

      if (assistanceRequestJunctions.length > 0) {
        await tx.assistanceRequestMaterial.updateMany({
          where: { id: { in: assistanceRequestJunctions.map(r => r.id) } },
          data: { price: assignment.price },
        });
      }

      // STEP 3: Cascade to PurchaseOrderMaterial
      const purchaseOrderJunctions = await tx.purchaseOrderMaterial.findMany({
        where: {
          materialId: assignment.materialId,
          purchaseOrder: {
            fiscalYearSnapshot: assignment.fiscalYear.year,
          },
        },
        select: { id: true },
      });

      if (purchaseOrderJunctions.length > 0) {
        await tx.purchaseOrderMaterial.updateMany({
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
    console.error("Update material assignment error:", error);
    return res.status(500).json({ error: "Failed to update assignment" });
  }
};

// DELETE
export const deleteFiscalYearMaterialAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.fiscalYearMaterialAssignment.delete({
      where: { id: parseInt(id) },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Delete material assignment error:", error);
    return res.status(500).json({ error: "Failed to delete assignment" });
  }
};