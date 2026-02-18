import prisma from "../libs/prisma.js";

// GET /stats/facility-staff/cards - Get overall statistics for stat cards
export async function getFacilityStaffStatsForCards(_req, res) {
  try {
    // Get overall counts (no filters)
    const [totalHouseholds, totalMembers, totalSurveys, ageGroupsData] =
      await Promise.all([
        prisma.household.count(),
        prisma.member.count(),
        prisma.survey.count(),
        prisma.member.findMany({
          select: {
            birthDate: true,
          },
        }),
      ]);

    // Calculate age groups
    const ageGroups = { "0-14": 0, "15-59": 0, "60+": 0 };
    ageGroupsData.forEach((member) => {
      const age = member.birthDate
        ? Math.floor((new Date() - new Date(member.birthDate)) / (365.25 * 24 * 60 * 60 * 1000))
        : 0;
      if (age <= 14) ageGroups["0-14"]++;
      else if (age <= 59) ageGroups["15-59"]++;
      else ageGroups["60+"]++;
    });

    return res.json({
      data: {
        totalHouseholds,
        totalMembers,
        totalSurveys,
        ageGroups,
      },
    });
  } catch (error) {
    console.error("Get overview stats error:", error);
    return res.status(500).json({ message: "Failed to fetch overview statistics" });
  }
}

// GET /stats/facility-staff/charts - Get dashboard statistics with filters (for charts)
export async function getFacilityStaffStatsForCharts(req, res) {
  try {
    const { amphoeId, tambonId } = req.query;

    const memberWhere = {};
    if (amphoeId) {
      memberWhere.amphoeId = parseInt(amphoeId);
    }
    if (tambonId) {
      memberWhere.tambonId = parseInt(tambonId);
    }

    // Get members matching location filter
    const members = await prisma.member.findMany({
      where: memberWhere,
      select: {
        id: true,
        birthDate: true,
      },
    });

    const memberIds = members.map((m) => m.id);

    // Get surveys for these members
    const surveys = await prisma.survey.findMany({
      where: memberIds.length > 0 ? {
        memberId: { in: memberIds }
      } : {},
      include: {
        patientType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Calculate age groups
    const ageGroups = { "0-14": 0, "15-59": 0, "60+": 0 };
    members.forEach((member) => {
      const age = member.birthDate
        ? Math.floor((new Date() - new Date(member.birthDate)) / (365.25 * 24 * 60 * 60 * 1000))
        : 0;
      if (age <= 14) ageGroups["0-14"]++;
      else if (age <= 59) ageGroups["15-59"]++;
      else ageGroups["60+"]++;
    });

    // Calculate patient type stats from surveys
    const patientTypeCounts = {};
    surveys.forEach((survey) => {
      if (survey.patientType) {
        const typeId = survey.patientType.id;
        const typeName = survey.patientType.name;
        if (!patientTypeCounts[typeId]) {
          patientTypeCounts[typeId] = { id: typeId, name: typeName, count: 0 };
        }
        patientTypeCounts[typeId].count++;
      }
    });

    const patientTypeStats = Object.values(patientTypeCounts);

    // Add "ไม่มี" category if needed
    const totalWithPatientType = patientTypeStats.reduce((sum, t) => sum + t.count, 0);
    if (totalWithPatientType < members.length) {
      patientTypeStats.push({
        id: null,
        name: "ไม่มี",
        count: members.length - totalWithPatientType,
      });
    }

    return res.json({
      data: {
        totalMembers: members.length,
        totalSurveys: surveys.length,
        ageGroups,
        patientTypeStats,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return res.status(500).json({ message: "Failed to fetch dashboard statistics" });
  }
}
