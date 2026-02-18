import prisma from "../libs/prisma.js";

// GET /api/fiscal-years - List all fiscal years
export const getFiscalYears = async (req, res) => {
  try {
    const { search } = req.query;

    const where = {};
    if (search) {
      where.year = { contains: search, mode: "insensitive" };
    }

    const fiscalYears = await prisma.fiscalYear.findMany({
      where,
      orderBy: { year: "desc" },
    });

    return res.json(fiscalYears);
  } catch (error) {
    console.error("Get fiscal years error:", error);
    return res.status(500).json({ error: "Failed to fetch fiscal years" });
  }
};

// POST /api/fiscal-years - Create fiscal year
export const createFiscalYear = async (req, res) => {
  try {
    const { year } = req.body;

    if (!year) {
      return res.status(400).json({ error: "year is required" });
    }

    // Check if year already exists
    const existing = await prisma.fiscalYear.findUnique({
      where: { year },
    });

    if (existing) {
      return res.status(400).json({ error: "ปีงบประมาณนี้มีอยู่แล้ว" });
    }

    const fiscalYear = await prisma.fiscalYear.create({
      data: { year: year.trim() },
    });

    return res.status(201).json(fiscalYear);
  } catch (error) {
    console.error("Create fiscal year error:", error);
    return res.status(500).json({ error: "Failed to create fiscal year" });
  }
};
