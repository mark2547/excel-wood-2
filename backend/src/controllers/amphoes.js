import prisma from "../libs/prisma.js";

// GET /amphoes - Get amphoes (defaults to Sakon Nakhon)
export async function getAmphoesByProvince(req, res) {
  try {
    const { provinceId } = req.query;

    let targetProvinceId = provinceId ? Number(provinceId) : null;

    // If no provinceId provided, default to Sakon Nakhon
    if (!targetProvinceId) {
      const sakonNakhon = await prisma.province.findFirst({
        where: { name: { equals: "สกลนคร", mode: "insensitive" } },
      });
      if (sakonNakhon) {
        targetProvinceId = sakonNakhon.id;
      } else {
        return res
          .status(500)
          .json({ message: "Default province (สกลนคร) not found" });
      }
    }

    const amphoes = await prisma.amphoe.findMany({
      where: { provinceId: targetProvinceId },
      select: {
        id: true,
        name: true,
        code: true,
        provinceId: true,
      },
      orderBy: { code: "asc" },
    });

    return res.json({ data: amphoes });
  } catch (error) {
    console.error("Get amphoes error:", error);
    return res.status(500).json({ message: "Failed to fetch amphoes" });
  }
}
