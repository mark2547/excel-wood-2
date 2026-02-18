import prisma from "../libs/prisma.js";

// GET /tambons - Get tambons by amphoeId or all tambons in province
export async function getTambonsByAmphoe(req, res) {
  try {
    const { amphoeId } = req.query;

    const where = {};
    if (amphoeId) {
      where.amphoeId = Number(amphoeId);
    }

    const tambons = await prisma.tambon.findMany({
      where,
      select: {
        id: true,
        name: true,
        code: true,
        amphoeId: true,
        amphoe: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { code: "asc" },
    });

    return res.json({ data: tambons });
  } catch (error) {
    console.error("Get tambons error:", error);
    return res.status(500).json({ message: "Failed to fetch tambons" });
  }
}
