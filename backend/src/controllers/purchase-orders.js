import prisma from "../libs/prisma.js";

// GET /api/purchase-orders/summary
// Query params: fiscalYearId, facilityId, type (equipment|material)
// Returns: Equipment/Material summary with requested and purchase quantities
export async function getPurchaseOrderSummary(req, res) {
  try {
    const { fiscalYearId, facilityId, type = "equipment" } = req.query;

    if (!fiscalYearId || !facilityId) {
      return res.status(400).json({ error: "fiscalYearId and facilityId are required" });
    }

    // Get fiscal year for snapshot
    const fiscalYear = await prisma.fiscalYear.findUnique({
      where: { id: Number(fiscalYearId) }
    });

    if (!fiscalYear) {
      return res.status(404).json({ error: "Fiscal year not found" });
    }

    // Check if existing PO exists for this fiscal year + facility (any type)
    const existingPO = await prisma.purchaseOrder.findFirst({
      where: {
        fiscalYearSnapshot: fiscalYear.year,
        OR: [
          {
            purchaseOrderEquipmentCategories: {
              some: { facilityId: Number(facilityId) }
            }
          },
          {
            purchaseOrderMaterials: {
              some: { facilityId: Number(facilityId) }
            }
          }
        ]
      },
      include: {
        purchaseOrderEquipmentCategories: {
          include: { equipmentCategory: true },
          where: { facilityId: Number(facilityId) }
        },
        purchaseOrderMaterials: {
          include: { material: true },
          where: { facilityId: Number(facilityId) }
        }
      }
    });

    // Build purchase quantity map from existing PO (if any)
    const purchaseQtyMap = new Map();
    if (existingPO) {
      const poItems =
        type === "equipment"
          ? existingPO.purchaseOrderEquipmentCategories
          : existingPO.purchaseOrderMaterials;

      for (const item of poItems) {
        const itemId = type === "equipment" ? item.equipmentCategoryId : item.materialId;
        purchaseQtyMap.set(itemId, item.quantity);
      }
    }

    // Always aggregate from AssistanceRequest to get all items
    const assistanceRequests = await prisma.assistanceRequest.findMany({
      where: {
        fiscalYearId: Number(fiscalYearId),
        facilityId: Number(facilityId)
      },
      include: {
        ...(type === "equipment"
          ? { assistanceRequestEquipmentCategories: { include: { equipmentCategory: true } } }
          : { assistanceRequestMaterials: { include: { material: true } } })
      }
    });

    // Aggregate by equipment category or material
    const itemMap = new Map();

    for (const request of assistanceRequests) {
      const items =
        type === "equipment"
          ? request.assistanceRequestEquipmentCategories
          : request.assistanceRequestMaterials;

      for (const item of items) {
        const categoryOrMaterial =
          type === "equipment" ? item.equipmentCategory : item.material;

        const existing = itemMap.get(categoryOrMaterial.id);
        if (existing) {
          existing.requestedQty += item.quantity;
        } else {
          itemMap.set(categoryOrMaterial.id, {
            id: categoryOrMaterial.id,
            name: categoryOrMaterial.name,
            requestedQty: item.quantity,
            purchaseQty: purchaseQtyMap.get(categoryOrMaterial.id) || null
          });
        }
      }
    }

    const data = Array.from(itemMap.values()).sort((a, b) => a.id - b.id);

    return res.json({
      data,
      source: existingPO ? "purchase_order" : "assistance_request",
      ...(existingPO && {
        purchaseOrderId: existingPO.id,
        orderNumber: existingPO.orderNumber
      })
    });
  } catch (error) {
    console.error("Error getting purchase order summary:", error);
    return res.status(500).json({ error: "Failed to get purchase order summary" });
  }
}

// GET /api/purchase-orders/search
// Query params: fiscalYearId, facilityId, type
// Returns: Existing purchase order for the given criteria
export async function searchPurchaseOrder(req, res) {
  try {
    const { fiscalYearId, facilityId, type = "equipment" } = req.query;

    if (!fiscalYearId || !facilityId) {
      return res.status(400).json({ error: "fiscalYearId and facilityId are required" });
    }

    // Get fiscal year for snapshot
    const fiscalYear = await prisma.fiscalYear.findUnique({
      where: { id: Number(fiscalYearId) }
    });

    if (!fiscalYear) {
      return res.status(404).json({ error: "Fiscal year not found" });
    }

    const purchaseOrder = await prisma.purchaseOrder.findFirst({
      where: {
        fiscalYearSnapshot: fiscalYear.year,
        OR: [
          {
            purchaseOrderEquipmentCategories: {
              some: { facilityId: Number(facilityId) }
            }
          },
          {
            purchaseOrderMaterials: {
              some: { facilityId: Number(facilityId) }
            }
          }
        ]
      },
      include: {
        purchaseOrderEquipmentCategories: {
          include: { equipmentCategory: true },
          where: { facilityId: Number(facilityId) }
        },
        purchaseOrderMaterials: {
          include: { material: true },
          where: { facilityId: Number(facilityId) }
        }
      }
    });

    if (!purchaseOrder) {
      return res.status(404).json({ error: "Purchase order not found" });
    }

    return res.json({ data: purchaseOrder });
  } catch (error) {
    console.error("Error searching purchase order:", error);
    return res.status(500).json({ error: "Failed to search purchase order" });
  }
}

// GET /api/purchase-orders/by-order-number/:orderNumber
// Returns: Purchase order with all items by order number
export async function getPurchaseOrderByOrderNumber(req, res) {
  try {
    const { orderNumber } = req.params;

    if (!orderNumber) {
      return res.status(400).json({ error: "orderNumber is required" });
    }

    // Convert to string and trim whitespace
    const cleanOrderNumber = String(orderNumber).trim();

    console.log('[PurchaseOrder] Searching by order number:', cleanOrderNumber, '(original:', orderNumber, ')');

    const purchaseOrder = await prisma.purchaseOrder.findUnique({
      where: { orderNumber: cleanOrderNumber },
      include: {
        purchaseOrderEquipmentCategories: {
          include: {
            equipmentCategory: true,
            facility: true
          }
        },
        purchaseOrderMaterials: {
          include: {
            material: true,
            facility: true
          }
        }
      }
    });

    if (!purchaseOrder) {
      console.log('[PurchaseOrder] Order number not found:', cleanOrderNumber);
      return res.status(404).json({ error: "Purchase order not found" });
    }

    console.log('[PurchaseOrder] Found order:', {
      id: purchaseOrder.id,
      orderNumber: purchaseOrder.orderNumber,
      fiscalYearSnapshot: purchaseOrder.fiscalYearSnapshot,
      equipmentCategoriesCount: purchaseOrder.purchaseOrderEquipmentCategories?.length || 0,
      materialsCount: purchaseOrder.purchaseOrderMaterials?.length || 0
    });

    return res.json({ data: purchaseOrder });
  } catch (error) {
    console.error("[PurchaseOrder] Error getting purchase order by number:", error);
    return res.status(500).json({ error: "Failed to get purchase order" });
  }
}

// POST /api/purchase-orders
// Body: { fiscalYearId, facilityId, type, items: [{ id, quantity }] }
// Creates or updates a purchase order
export async function upsertPurchaseOrder(req, res) {
  try {
    const { fiscalYearId, facilityId, type = "equipment", items = [] } = req.body;

    console.log('[PurchaseOrder] Upsert request:', { fiscalYearId, facilityId, type, items });

    if (!fiscalYearId || !facilityId) {
      return res.status(400).json({ error: "fiscalYearId and facilityId are required" });
    }

    if (items.length === 0) {
      return res.status(400).json({ error: "At least one item is required" });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Get fiscal year
      const fiscalYear = await tx.fiscalYear.findUnique({
        where: { id: Number(fiscalYearId) }
      });

      if (!fiscalYear) {
        throw new Error("Fiscal year not found");
      }

      console.log('[PurchaseOrder] Fiscal year:', fiscalYear);

      // Check if existing PO exists for this fiscal year + facility (any type)
      const existingPO = await tx.purchaseOrder.findFirst({
        where: {
          fiscalYearSnapshot: fiscalYear.year,
          OR: [
            {
              purchaseOrderEquipmentCategories: {
                some: { facilityId: Number(facilityId) }
              }
            },
            {
              purchaseOrderMaterials: {
                some: { facilityId: Number(facilityId) }
              }
            }
          ]
        }
      });

      console.log('[PurchaseOrder] Existing PO:', existingPO ? `ID: ${existingPO.id}, Order#: ${existingPO.orderNumber}` : 'None');

      let purchaseOrder;

      if (existingPO) {
        console.log('[PurchaseOrder] Updating existing PO...');
        // Update: delete old items and create new ones
        if (type === "equipment") {
          const deleted = await tx.purchaseOrderEquipmentCategory.deleteMany({
            where: {
              purchaseOrderId: existingPO.id,
              facilityId: Number(facilityId)
            }
          });
          console.log('[PurchaseOrder] Deleted old equipment categories:', deleted.count);

          // Create new equipment category items WITH price from FiscalYearAssignment
          const equipmentCategoriesData = await Promise.all(
            items.map(async (item) => {
              const assignment = await tx.fiscalYearEquipmentCategoryAssignment.findFirst({
                where: {
                  equipmentCategoryId: Number(item.id),
                  fiscalYearId: Number(fiscalYearId)
                },
                select: { price: true }
              });

              return {
                equipmentCategoryId: Number(item.id),
                quantity: Number(item.quantity),
                facilityId: Number(facilityId),
                price: assignment?.price || 0.0
              };
            })
          );

          console.log('[PurchaseOrder] Creating equipment categories:', equipmentCategoriesData);

          purchaseOrder = await tx.purchaseOrder.update({
            where: { id: existingPO.id },
            data: {
              purchaseOrderEquipmentCategories: {
                create: equipmentCategoriesData
              }
            },
            include: {
              purchaseOrderEquipmentCategories: {
                include: { equipmentCategory: true }
              }
            }
          });
          console.log('[PurchaseOrder] Updated PO:', purchaseOrder.id);
        } else {
          const deleted = await tx.purchaseOrderMaterial.deleteMany({
            where: {
              purchaseOrderId: existingPO.id,
              facilityId: Number(facilityId)
            }
          });
          console.log('[PurchaseOrder] Deleted old materials:', deleted.count);

          // Create new material items WITH price from FiscalYearAssignment
          const materialsData = await Promise.all(
            items.map(async (item) => {
              const assignment = await tx.fiscalYearMaterialAssignment.findFirst({
                where: {
                  materialId: Number(item.id),
                  fiscalYearId: Number(fiscalYearId)
                },
                select: { price: true }
              });

              return {
                materialId: Number(item.id),
                quantity: Number(item.quantity),
                facilityId: Number(facilityId),
                price: assignment?.price || 0.0
              };
            })
          );

          console.log('[PurchaseOrder] Creating materials:', materialsData);

          purchaseOrder = await tx.purchaseOrder.update({
            where: { id: existingPO.id },
            data: {
              purchaseOrderMaterials: {
                create: materialsData
              }
            },
            include: {
              purchaseOrderMaterials: {
                include: { material: true }
              }
            }
          });
          console.log('[PurchaseOrder] Updated PO:', purchaseOrder.id);
        }
      } else {
        console.log('[PurchaseOrder] Creating new PO...');
        // Create new PO with orderNumber
        // Count existing POs for this fiscal year to generate running number
        const existingCount = await tx.purchaseOrder.count({
          where: {
            fiscalYearSnapshot: fiscalYear.year
          }
        });

        // Running number: 3 digits (001, 002, etc.)
        const runningNumber = (existingCount + 1).toString().padStart(3, "0");

        // Fiscal year: last 2 digits (e.g., "2568" -> "68")
        const fiscalYearShort = fiscalYear.year.toString().slice(-2);

        // Generate order number: fiscal year + running number (e.g., "68001")
        const orderNumber = `${fiscalYearShort}${runningNumber}`;

        // Validate order number format: 5 digits total (YY + XXX)
        const orderNumberRegex = /^\d{5}$/;
        if (!orderNumberRegex.test(orderNumber)) {
          throw new Error(`Invalid order number format: ${orderNumber}. Expected format: YYXXX (e.g., 68001)`);
        }

        console.log('[PurchaseOrder] Generated order number:', orderNumber);

        if (type === "equipment") {
          const equipmentCategoriesData = await Promise.all(
            items.map(async (item) => {
              const assignment = await tx.fiscalYearEquipmentCategoryAssignment.findFirst({
                where: {
                  equipmentCategoryId: Number(item.id),
                  fiscalYearId: Number(fiscalYearId)
                },
                select: { price: true }
              });

              return {
                equipmentCategoryId: Number(item.id),
                quantity: Number(item.quantity),
                facilityId: Number(facilityId),
                price: assignment?.price || 0.0
              };
            })
          );

          console.log('[PurchaseOrder] Creating equipment categories:', equipmentCategoriesData);

          purchaseOrder = await tx.purchaseOrder.create({
            data: {
              orderNumber,
              fiscalYearSnapshot: fiscalYear.year,
              purchaseOrderEquipmentCategories: {
                create: equipmentCategoriesData
              }
            },
            include: {
              purchaseOrderEquipmentCategories: {
                include: { equipmentCategory: true }
              }
            }
          });
          console.log('[PurchaseOrder] Created PO:', purchaseOrder.id, 'with', purchaseOrder.purchaseOrderEquipmentCategories.length, 'items');
        } else {
          const materialsData = await Promise.all(
            items.map(async (item) => {
              const assignment = await tx.fiscalYearMaterialAssignment.findFirst({
                where: {
                  materialId: Number(item.id),
                  fiscalYearId: Number(fiscalYearId)
                },
                select: { price: true }
              });

              return {
                materialId: Number(item.id),
                quantity: Number(item.quantity),
                facilityId: Number(facilityId),
                price: assignment?.price || 0.0
              };
            })
          );

          console.log('[PurchaseOrder] Creating materials:', materialsData);

          purchaseOrder = await tx.purchaseOrder.create({
            data: {
              orderNumber,
              fiscalYearSnapshot: fiscalYear.year,
              purchaseOrderMaterials: {
                create: materialsData
              }
            },
            include: {
              purchaseOrderMaterials: {
                include: { material: true }
              }
            }
          });
          console.log('[PurchaseOrder] Created PO:', purchaseOrder.id, 'with', purchaseOrder.purchaseOrderMaterials.length, 'items');
        }
      }

      return purchaseOrder;
    });

    console.log('[PurchaseOrder] Transaction complete, returning:', result);
    return res.status(201).json(result);
  } catch (error) {
    console.error("[PurchaseOrder] Error upserting purchase order:", error);
    return res.status(500).json({ error: error.message || "Failed to upsert purchase order" });
  }
}
