import prisma from "../libs/prisma.js";

// GET /api/surveys
// Query params: page, limit, surveyYear, surveyRound, memberId
export async function getAllSurveys(req, res) {
  try {
    const { page = 1, limit = 10, surveyYear, surveyRound, memberId } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);

    const where = {};
    if (surveyYear) where.surveyYear = Number(surveyYear);
    if (surveyRound) where.surveyRound = Number(surveyRound);
    if (memberId) where.memberId = Number(memberId);

    const [surveys, total] = await Promise.all([
      prisma.survey.findMany({
        where,
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              citizenId: true,
              moo: true,
              village: true,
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
              amphoe: {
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
            },
          },
          patientType: {
            select: {
              id: true,
              name: true,
            },
          },
          disabilityType: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: [
          { surveyYear: "desc" },
          { surveyRound: "desc" },
          { createdAt: "desc" },
        ],
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.survey.count({ where }),
    ]);

    return res.json({
      data: surveys,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get all surveys error:", error);
    return res.status(500).json({ message: "Failed to fetch surveys" });
  }
}

// GET /surveys/:id - Get survey by ID
export async function getSurveyById(req, res) {
  try {
    const { id } = req.params;

    const survey = await prisma.survey.findUnique({
      where: { id: parseInt(id) },
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
            phone: true,
            moo: true,
            village: true,
            alley: true,
            road: true,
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
            amphoe: {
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
            province: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        patientType: true,
        disabilityType: true,
      },
    });

    if (!survey) {
      return res.status(404).json({ message: "Survey not found" });
    }

    return res.json({ data: survey });
  } catch (error) {
    console.error("Get survey by ID error:", error);
    return res.status(500).json({ message: "Failed to fetch survey" });
  }
}

// POST /api/surveys - Create a new survey for a member
export async function createSurvey(req, res) {
  try {
    const { surveyYear, surveyRound, surveyDate, memberId, patientTypeId, disabilityTypeId, congenitalDisease } = req.body;

    // Validate required fields
    if (!surveyYear || !surveyRound || !memberId) {
      return res.status(400).json({
        message: "surveyYear, surveyRound, and memberId are required",
      });
    }

    // Check if member exists
    const member = await prisma.member.findUnique({
      where: { id: Number(memberId) },
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Check if survey already exists for this member + year + round
    const existingSurvey = await prisma.survey.findFirst({
      where: {
        memberId: Number(memberId),
        surveyYear: Number(surveyYear),
        surveyRound: Number(surveyRound),
      },
    });

    if (existingSurvey) {
      return res.status(400).json({
        message: "Survey already exists for this member in this year and round",
      });
    }

    // Create survey
    const survey = await prisma.survey.create({
      data: {
        surveyYear: Number(surveyYear),
        surveyRound: Number(surveyRound),
        surveyDate: surveyDate ? new Date(surveyDate) : null,
        memberId: Number(memberId),
        patientTypeId: patientTypeId ? Number(patientTypeId) : null,
        disabilityTypeId: disabilityTypeId ? Number(disabilityTypeId) : null,
        congenitalDisease: congenitalDisease || null,
      },
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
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
        patientType: true,
        disabilityType: true,
      },
    });

    return res.status(201).json(survey);
  } catch (error) {
    console.error("Create survey error:", error);
    return res.status(500).json({ message: "Failed to create survey" });
  }
}

// PUT /api/surveys/:id - Update a survey
export async function updateSurvey(req, res) {
  try {
    const { id } = req.params;
    const { surveyYear, surveyRound, surveyDate, patientTypeId, disabilityTypeId, congenitalDisease } = req.body;

    // Check if survey exists
    const existingSurvey = await prisma.survey.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingSurvey) {
      return res.status(404).json({ message: "Survey not found" });
    }

    // Update survey
    const updatedSurvey = await prisma.survey.update({
      where: { id: parseInt(id) },
      data: {
        surveyYear: surveyYear !== undefined ? Number(surveyYear) : existingSurvey.surveyYear,
        surveyRound: surveyRound !== undefined ? Number(surveyRound) : existingSurvey.surveyRound,
        surveyDate: surveyDate !== undefined ? (surveyDate ? new Date(surveyDate) : null) : existingSurvey.surveyDate,
        patientTypeId: patientTypeId !== undefined ? (patientTypeId ? Number(patientTypeId) : null) : existingSurvey.patientTypeId,
        disabilityTypeId: disabilityTypeId !== undefined ? (disabilityTypeId ? Number(disabilityTypeId) : null) : existingSurvey.disabilityTypeId,
        congenitalDisease: congenitalDisease !== undefined ? congenitalDisease : existingSurvey.congenitalDisease,
      },
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            citizenId: true,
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
        patientType: true,
        disabilityType: true,
      },
    });

    return res.json(updatedSurvey);
  } catch (error) {
    console.error("Update survey error:", error);
    return res.status(500).json({ message: "Failed to update survey" });
  }
}

// DELETE /api/surveys/:id - Delete a survey
export async function deleteSurvey(req, res) {
  try {
    const { id } = req.params;

    // Check if survey exists
    const existingSurvey = await prisma.survey.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingSurvey) {
      return res.status(404).json({ message: "Survey not found" });
    }

    // Delete survey (cascade will handle related records)
    await prisma.survey.delete({
      where: { id: parseInt(id) },
    });

    return res.json({
      message: "Survey deleted successfully",
      deletedSurveyId: parseInt(id),
    });
  } catch (error) {
    console.error("Delete survey error:", error);
    return res.status(500).json({ message: "Failed to delete survey" });
  }
}

// GET /api/surveys/stats/dashboard - Get survey statistics for dashboard
export async function getSurveyStats(req, res) {
  try {
    const { surveyYear, surveyRound } = req.query;

    const where = {};
    if (surveyYear) where.surveyYear = Number(surveyYear);
    if (surveyRound) where.surveyRound = Number(surveyRound);

    const [totalCount, patientTypeStats] = await Promise.all([
      prisma.survey.count({ where }),
      prisma.survey.groupBy({
        by: ["patientTypeId"],
        where,
        _count: true,
      }),
    ]);

    // Format patient type stats
    const formattedPatientTypeStats = await Promise.all(
      patientTypeStats.map(async (stat) => {
        if (!stat.patientTypeId) return null;

        const patientType = await prisma.patientType.findUnique({
          where: { id: stat.patientTypeId },
          select: { id: true, name: true },
        });

        return {
          patientType,
          count: stat._count,
        };
      })
    );

    return res.json({
      data: {
        totalSurveys: totalCount,
        patientTypeStats: formattedPatientTypeStats.filter(Boolean),
      },
    });
  } catch (error) {
    console.error("Get survey stats error:", error);
    return res.status(500).json({ message: "Failed to fetch survey statistics" });
  }
}
