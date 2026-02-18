import prisma from "../libs/prisma.js";

// GET /patient-types - Get all patient types
export async function getPatientTypes(req, res) {
  try {
    const patientTypes = await prisma.patientType.findMany({
      orderBy: { id: "asc" },
    });

    return res.json({ data: patientTypes });
  } catch (error) {
    console.error("Get patient types error:", error);
    return res.status(500).json({ message: "Failed to fetch patient types" });
  }
}
