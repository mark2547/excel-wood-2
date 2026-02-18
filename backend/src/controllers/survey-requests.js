import prisma from "../libs/prisma.js";
import { buildSurveyRequestPdf, createPdfDocument } from "../utils/pdf-export.js";

// GET /api/survey-requests/summary
// Query params: fiscalYearId, facilityId (optional)
export async function getSurveyRequestSummary(req, res) {
  try {
    const { fiscalYearId, facilityId } = req.query;

    if (!fiscalYearId) {
      return res.status(400).json({ error: "Fiscal Year ID is required" });
    }

    // For facility staff, use their facility ID
    const targetFacilityId = req.user.roles.includes("FACILITY_STAFF")
      ? req.user.facilityId
      : facilityId ? Number(facilityId) : null;

    const where = {
      assistanceRequest: {
        fiscalYearId: Number(fiscalYearId),
      },
    };

    if (targetFacilityId) {
      where.assistanceRequest.facilityId = targetFacilityId;
    }

    // Get all assistance request equipment categories with includes
    const equipmentItems = await prisma.assistanceRequestEquipmentCategory.findMany({
      where,
      include: {
        equipmentCategory: {
          select: {
            id: true,
            name: true,
            unit: true,
          },
        },
      },
    });

    // Aggregate equipment data by category
    const equipmentMap = new Map();
    for (const item of equipmentItems) {
      const key = item.equipmentCategoryId;
      const existing = equipmentMap.get(key);
      const quantity = item.quantity;

      if (existing) {
        existing.totalQuantity += quantity;
      } else {
        equipmentMap.set(key, {
          equipmentCategoryId: key,
          equipmentCategory: item.equipmentCategory,
          totalQuantity: quantity,
        });
      }
    }

    const equipmentData = Array.from(equipmentMap.values());

    // Get all assistance request materials with includes
    const materialItems = await prisma.assistanceRequestMaterial.findMany({
      where,
      include: {
        material: {
          select: {
            id: true,
            name: true,
            unit: true,
          },
        },
      },
    });

    // Aggregate material data by material
    const materialMap = new Map();
    for (const item of materialItems) {
      const key = item.materialId;
      const existing = materialMap.get(key);
      const quantity = item.quantity;

      if (existing) {
        existing.totalQuantity += quantity;
      } else {
        materialMap.set(key, {
          materialId: key,
          material: item.material,
          totalQuantity: quantity,
        });
      }
    }

    const materialData = Array.from(materialMap.values());

    return res.json({
      equipmentData,
      materialData
    });
  } catch (error) {
    console.error("Error getting survey request summary:", error);
    return res.status(500).json({ error: "Failed to get survey request summary" });
  }
}

// GET /api/survey-requests/details
// Query params: fiscalYearId, equipmentCategoryId, facilityId (optional)
export async function getSurveyRequestDetails(req, res) {
  try {
    const { fiscalYearId, equipmentCategoryId, facilityId } = req.query;

    if (!fiscalYearId || !equipmentCategoryId) {
      return res.status(400).json({ error: "Fiscal Year ID and Equipment Category ID are required" });
    }

    // For facility staff, use their facility ID
    const targetFacilityId = req.user.roles.includes("FACILITY_STAFF")
      ? req.user.facilityId
      : facilityId ? Number(facilityId) : null;

    const where = {
      equipmentCategoryId: Number(equipmentCategoryId),
      assistanceRequest: {
        fiscalYearId: Number(fiscalYearId),
      },
    };

    if (targetFacilityId) {
      where.assistanceRequest.facilityId = targetFacilityId;
    }

    // Get all assistance request equipment categories with details
    const data = await prisma.assistanceRequestEquipmentCategory.findMany({
      where,
      include: {
        equipmentCategory: {
          select: {
            id: true,
            name: true,
            unit: true,
          },
        },
        assistanceRequest: {
          select: {
            id: true,
            code: true,
            requestDate: true,
            patient: {
              select: {
                id: true,
                prefix: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                firstName: true,
                lastName: true,
              },
            },
            facility: {
              select: {
                id: true,
                name: true,
              },
            },
            fiscalYear: {
              select: {
                id: true,
                year: true,
              },
            },
          },
        },
      },
      orderBy: {
        assistanceRequest: {
          requestDate: 'desc',
        },
      },
    });

    return res.json({ data });
  } catch (error) {
    console.error("Error getting survey request details:", error);
    return res.status(500).json({ error: "Failed to get survey request details" });
  }
}

// GET /api/survey-requests/material-details
// Query params: fiscalYearId, materialId, facilityId (optional)
export async function getSurveyRequestMaterialDetails(req, res) {
  try {
    const { fiscalYearId, materialId, facilityId } = req.query;

    if (!fiscalYearId || !materialId) {
      return res.status(400).json({ error: "Fiscal Year ID and Material ID are required" });
    }

    // For facility staff, use their facility ID
    const targetFacilityId = req.user.roles.includes("FACILITY_STAFF")
      ? req.user.facilityId
      : facilityId ? Number(facilityId) : null;

    const where = {
      materialId: Number(materialId),
      assistanceRequest: {
        fiscalYearId: Number(fiscalYearId),
      },
    };

    if (targetFacilityId) {
      where.assistanceRequest.facilityId = targetFacilityId;
    }

    // Get all assistance request materials with details
    const data = await prisma.assistanceRequestMaterial.findMany({
      where,
      include: {
        material: {
          select: {
            id: true,
            name: true,
            unit: true,
          },
        },
        assistanceRequest: {
          select: {
            id: true,
            code: true,
            requestDate: true,
            patient: {
              select: {
                id: true,
                prefix: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                firstName: true,
                lastName: true,
              },
            },
            facility: {
              select: {
                id: true,
                name: true,
              },
            },
            fiscalYear: {
              select: {
                id: true,
                year: true,
              },
            },
          },
        },
      },
      orderBy: {
        assistanceRequest: {
          requestDate: 'desc',
        },
      },
    });

    return res.json({ data });
  } catch (error) {
    console.error("Error getting survey request material details:", error);
    return res.status(500).json({ error: "Failed to get survey request material details" });
  }
}

// GET /api/survey-requests/pdf/equipment
export async function exportSurveyRequestEquipmentPdf(req, res) {
  try {
    const { fiscalYearId } = req.query;

    if (!fiscalYearId) {
      return res.status(400).json({ error: "Fiscal Year ID is required" });
    }

    // For facility staff, use their facility
    const targetFacilityId = req.user.roles.includes("FACILITY_STAFF")
      ? req.user.facilityId
      : null;

    if (!targetFacilityId) {
      return res.status(400).json({ error: "Facility ID is required" });
    }

    // Get fiscal year, facility info, staff info, and equipment summary
    const [fiscalYear, facility, facilityStaff, equipmentSummary] = await Promise.all([
      prisma.fiscalYear.findUnique({ where: { id: Number(fiscalYearId) } }),
      prisma.facility.findUnique({
        where: { id: targetFacilityId },
        include: { amphoe: true },
      }),
      prisma.user.findUnique({
        where: { id: req.user.id },
        include: {
          prefix: true,
          position: true,
        },
      }),
      prisma.assistanceRequestEquipmentCategory.groupBy({
        by: ['equipmentCategoryId'],
        where: {
          assistanceRequest: {
            fiscalYearId: Number(fiscalYearId),
            facilityId: targetFacilityId,
          },
        },
        _sum: { quantity: true },
      }),
    ]);

    if (!fiscalYear || !facility) {
      return res.status(404).json({ error: "Fiscal year or facility not found" });
    }

    // Get equipment category details and build rows
    const rows = await Promise.all(
      equipmentSummary.map(async (item) => {
        const equipmentCategory = await prisma.equipmentCategory.findUnique({
          where: { id: item.equipmentCategoryId },
          select: {
            name: true,
            unit: true,
          },
        });

        return {
          name: equipmentCategory.name,
          unit: equipmentCategory.unit,
          quantity: item._sum.quantity || 0,
        };
      })
    );

    const docDefinition = buildSurveyRequestPdf({
      sectionName: "รายการครุภัณฑ์",
      sectionColor: "#eab308",
      rows,
      fiscalYear: fiscalYear.year,
      facilityInfo: facility,
      facilityStaff,
    });

    const pdfDoc = await createPdfDocument(docDefinition);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="survey-equipment-${facility.code}-${fiscalYear.year}.pdf"`
    );

    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    console.error("Error exporting survey equipment PDF:", error);
    return res.status(500).json({ error: "Failed to export PDF" });
  }
}

// GET /api/survey-requests/pdf/materials
export async function exportSurveyRequestMaterialsPdf(req, res) {
  try {
    const { fiscalYearId } = req.query;

    if (!fiscalYearId) {
      return res.status(400).json({ error: "Fiscal Year ID is required" });
    }

    // For facility staff, use their facility
    const targetFacilityId = req.user.roles.includes("FACILITY_STAFF")
      ? req.user.facilityId
      : null;

    if (!targetFacilityId) {
      return res.status(400).json({ error: "Facility ID is required" });
    }

    // Get fiscal year, facility info, staff info, and material summary
    const [fiscalYear, facility, facilityStaff, materialSummary] = await Promise.all([
      prisma.fiscalYear.findUnique({ where: { id: Number(fiscalYearId) } }),
      prisma.facility.findUnique({
        where: { id: targetFacilityId },
        include: { amphoe: true },
      }),
      prisma.user.findUnique({
        where: { id: req.user.id },
        include: {
          prefix: true,
          position: true,
        },
      }),
      prisma.assistanceRequestMaterial.groupBy({
        by: ['materialId'],
        where: {
          assistanceRequest: {
            fiscalYearId: Number(fiscalYearId),
            facilityId: targetFacilityId,
          },
        },
        _sum: { quantity: true },
      }),
    ]);

    if (!fiscalYear || !facility) {
      return res.status(404).json({ error: "Fiscal year or facility not found" });
    }

    // Get material details and build rows
    const rows = await Promise.all(
      materialSummary.map(async (item) => {
        const material = await prisma.material.findUnique({
          where: { id: item.materialId },
          select: {
            name: true,
            unit: true,
          },
        });

        return {
          name: material.name,
          unit: material.unit,
          quantity: item._sum.quantity || 0,
        };
      })
    );

    const docDefinition = buildSurveyRequestPdf({
      sectionName: "รายการวัสดุ",
      sectionColor: "#eab308",
      rows,
      fiscalYear: fiscalYear.year,
      facilityInfo: facility,
      facilityStaff,
    });

    const pdfDoc = await createPdfDocument(docDefinition);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="survey-materials-${facility.code}-${fiscalYear.year}.pdf"`
    );

    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    console.error("Error exporting survey materials PDF:", error);
    return res.status(500).json({ error: "Failed to export PDF" });
  }
}

// GET /api/survey-requests/province-summary
// Query params: fiscalYearId, reportType (equipment|material)
export async function getProvinceSurveyRequestSummary(req, res) {
  try {
    const { fiscalYearId, reportType = "equipment" } = req.query;

    if (!fiscalYearId) {
      return res.status(400).json({ error: "Fiscal Year ID is required" });
    }

    // Get Sakon Nakhon province
    const sakonNakhon = await prisma.province.findFirst({
      where: { name: { equals: "สกลนคร", mode: "insensitive" } },
    });

    if (!sakonNakhon) {
      return res.status(404).json({ error: "Province not found" });
    }

    // Get all amphoes with facilities that have assistance requests in this fiscal year
    const amphoes = await prisma.amphoe.findMany({
      where: { provinceId: sakonNakhon.id },
      include: {
        facilities: {
          where: {
            assistanceRequests: {
              some: { fiscalYearId: Number(fiscalYearId) }
            }
          },
          select: { id: true }
        }
      },
      orderBy: { code: "asc" },
    });

    // For each amphoe, get equipment/material summary
    const results = await Promise.all(
      amphoes.map(async (amphoe) => {
        const facilityIds = amphoe.facilities.map((f) => f.id);

        if (facilityIds.length === 0) {
          return {
            amphoeId: amphoe.id,
            amphoeName: amphoe.name,
            totalQuantity: 0,
            categories: [],
          };
        }

        if (reportType === "equipment") {
          // Group by equipment category
          const summary = await prisma.assistanceRequestEquipmentCategory.groupBy({
            by: ["equipmentCategoryId"],
            where: {
              assistanceRequest: {
                fiscalYearId: Number(fiscalYearId),
                facilityId: { in: facilityIds },
              },
            },
            _sum: { quantity: true },
          });

          // Get equipment category details
          const categoryData = await Promise.all(
            summary.map(async (item) => {
              const cat = await prisma.equipmentCategory.findUnique({
                where: { id: item.equipmentCategoryId },
                select: { id: true, name: true },
              });
              return {
                categoryId: cat.id,
                name: cat.name,
                total: item._sum.quantity || 0,
              };
            })
          );

          const totalQuantity = categoryData.reduce((sum, item) => sum + item.total, 0);

          return {
            amphoeId: amphoe.id,
            amphoeName: amphoe.name,
            totalQuantity,
            categories: categoryData,
          };
        } else {
          // Group by material
          const summary = await prisma.assistanceRequestMaterial.groupBy({
            by: ["materialId"],
            where: {
              assistanceRequest: {
                fiscalYearId: Number(fiscalYearId),
                facilityId: { in: facilityIds },
              },
            },
            _sum: { quantity: true },
          });

          // Get material details
          const materialData = await Promise.all(
            summary.map(async (item) => {
              const mat = await prisma.material.findUnique({
                where: { id: item.materialId },
                select: { id: true, name: true },
              });
              return {
                materialId: mat.id,
                name: mat.name,
                total: item._sum.quantity || 0,
              };
            })
          );

          const totalQuantity = materialData.reduce((sum, item) => sum + item.total, 0);

          return {
            amphoeId: amphoe.id,
            amphoeName: amphoe.name,
            totalQuantity,
            materials: materialData,
          };
        }
      })
    );

    return res.json({ data: results });
  } catch (error) {
    console.error("Error getting province survey request summary:", error);
    return res.status(500).json({ error: "Failed to get province summary" });
  }
}

// GET /api/survey-requests/amphoe-summary
// Query params: fiscalYearId, amphoeId, reportType (equipment|material)
export async function getAmphoeSurveyRequestSummary(req, res) {
  try {
    const { fiscalYearId, amphoeId, reportType = "equipment" } = req.query;

    if (!fiscalYearId || !amphoeId) {
      return res.status(400).json({ error: "Fiscal Year ID and Amphoe ID are required" });
    }

    // Get amphoe name
    const amphoe = await prisma.amphoe.findUnique({
      where: { id: Number(amphoeId) },
      select: { id: true, name: true },
    });

    if (!amphoe) {
      return res.status(404).json({ error: "Amphoe not found" });
    }

    // Get facilities in this amphoe
    const facilities = await prisma.facility.findMany({
      where: { amphoeId: Number(amphoeId) },
      select: { id: true, name: true },
      orderBy: { code: "asc" },
    });

    const facilityIds = facilities.map((f) => f.id);

    if (facilityIds.length === 0) {
      return res.json({ data: [] });
    }

    // For each facility, get equipment/material summary
    const results = await Promise.all(
      facilities.map(async (facility) => {
        if (reportType === "equipment") {
          // Group by equipment category for this facility
          const summary = await prisma.assistanceRequestEquipmentCategory.groupBy({
            by: ["equipmentCategoryId"],
            where: {
              assistanceRequest: {
                fiscalYearId: Number(fiscalYearId),
                facilityId: facility.id,
              },
            },
            _sum: { quantity: true },
          });

          // Get equipment category details
          const categoryData = await Promise.all(
            summary.map(async (item) => {
              const cat = await prisma.equipmentCategory.findUnique({
                where: { id: item.equipmentCategoryId },
                select: { id: true, name: true },
              });
              return {
                categoryId: cat.id,
                name: cat.name,
                total: item._sum.quantity || 0,
              };
            })
          );

          const totalQuantity = categoryData.reduce((sum, item) => sum + item.total, 0);

          return {
            facilityId: facility.id,
            facilityName: facility.name,
            totalQuantity,
            categories: categoryData,
          };
        } else {
          // Group by material for this facility
          const summary = await prisma.assistanceRequestMaterial.groupBy({
            by: ["materialId"],
            where: {
              assistanceRequest: {
                fiscalYearId: Number(fiscalYearId),
                facilityId: facility.id,
              },
            },
            _sum: { quantity: true },
          });

          // Get material details
          const materialData = await Promise.all(
            summary.map(async (item) => {
              const mat = await prisma.material.findUnique({
                where: { id: item.materialId },
                select: { id: true, name: true },
              });
              return {
                materialId: mat.id,
                name: mat.name,
                total: item._sum.quantity || 0,
              };
            })
          );

          const totalQuantity = materialData.reduce((sum, item) => sum + item.total, 0);

          return {
            facilityId: facility.id,
            facilityName: facility.name,
            totalQuantity,
            materials: materialData,
          };
        }
      })
    );

    return res.json({
      data: results,
      amphoeName: amphoe.name,
    });
  } catch (error) {
    console.error("Error getting amphoe survey request summary:", error);
    return res.status(500).json({ error: "Failed to get amphoe summary" });
  }
}

// GET /api/survey-requests/facility-summary
// Query params: fiscalYearId, facilityId, reportType (equipment|material)
export async function getFacilitySurveyRequestSummary(req, res) {
  try {
    const { fiscalYearId, facilityId, reportType = "equipment" } = req.query;

    if (!fiscalYearId || !facilityId) {
      return res.status(400).json({ error: "Fiscal Year ID and Facility ID are required" });
    }

    // Get facility info with amphoe name
    const facility = await prisma.facility.findUnique({
      where: { id: Number(facilityId) },
      select: {
        id: true,
        name: true,
        amphoeId: true,
        amphoe: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!facility) {
      return res.status(404).json({ error: "Facility not found" });
    }

    let data = [];

    if (reportType === "equipment") {
      // Get all assistance request equipment categories for this facility
      data = await prisma.assistanceRequestEquipmentCategory.findMany({
        where: {
          assistanceRequest: {
            fiscalYearId: Number(fiscalYearId),
            facilityId: Number(facilityId),
          },
        },
        include: {
          equipmentCategory: {
            select: {
              id: true,
              name: true,
              unit: true,
            },
          },
          assistanceRequest: {
            select: {
              id: true,
              code: true,
              patient: {
                select: {
                  id: true,
                  prefix: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: {
          assistanceRequest: {
            requestDate: 'desc',
          },
        },
      });
    } else {
      // Get all assistance request materials for this facility
      data = await prisma.assistanceRequestMaterial.findMany({
        where: {
          assistanceRequest: {
            fiscalYearId: Number(fiscalYearId),
            facilityId: Number(facilityId),
          },
        },
        include: {
          material: {
            select: {
              id: true,
              name: true,
              unit: true,
            },
          },
          assistanceRequest: {
            select: {
              id: true,
              code: true,
              patient: {
                select: {
                  id: true,
                  prefix: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: {
          assistanceRequest: {
            requestDate: 'desc',
          },
        },
      });
    }

    return res.json({
      data,
      facilityName: facility.name,
      amphoeId: facility.amphoeId,
      amphoeName: facility.amphoe?.name,
    });
  } catch (error) {
    console.error("Error getting facility survey request summary:", error);
    return res.status(500).json({ error: "Failed to get facility summary" });
  }
}
