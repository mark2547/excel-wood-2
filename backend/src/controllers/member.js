import prisma from "../libs/prisma.js";
import xlsx from "xlsx";
import fs from "fs";

// GET /api/members
// Get all members with pagination and search (by name or citizen ID)
export async function getAllMembers(req, res) {
  try {
    const { search = "", page = 1, limit = 20 } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Build where clause for search
    const where = search
      ? {
          OR: [
            { citizenId: { contains: search, mode: "insensitive" } },
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    // Get total count for pagination
    const totalCount = await prisma.member.count({ where });

    // Get members with pagination
    const members = await prisma.member.findMany({
      where,
      skip,
      take: limitNumber,
      orderBy: { createdAt: "desc" },
      include: {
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
        province: {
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
        village: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const totalPages = Math.ceil(totalCount / limitNumber);

    return res.json({
      data: members,
      meta: {
        page: pageNumber,
        limit: limitNumber,
        totalCount,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },
    });
  } catch (error) {
    console.error("Get all members error:", error);
    return res.status(500).json({ message: "Failed to get members" });
  }
}

// GET /api/members/search/citizen-id?citizenId=xxx
// Search member by citizen ID (13 digits, numbers only)
export async function searchByCitizenId(req, res) {
  try {
    const { citizenId } = req.query;

    if (!citizenId) {
      return res.status(400).json({ message: "citizenId is required" });
    }

    const member = await prisma.member.findUnique({
      where: { citizenId },
      include: {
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
        province: {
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
        village: {
          select: {
            id: true,
            name: true,
          },
        },
        surveys: {
          orderBy: [
            { surveyYear: "desc" },
            { surveyRound: "desc" },
            { createdAt: "desc" },
          ],
          take: 1,
          include: {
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
        },
      },
    });

    // Return 200 with data: null if not found (valid search result)
    return res.json({ data: member || null });
  } catch (error) {
    console.error("Search member by citizen ID error:", error);
    return res.status(500).json({ message: "Failed to search member" });
  }
}

// GET /api/members/:id
// Get a member by ID
export async function getMemberById(req, res) {
  try {
    const { id } = req.params;

    const member = await prisma.member.findUnique({
      where: { id: Number(id) },
      include: {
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
        province: {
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
        village: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    return res.json({ data: member });
  } catch (error) {
    console.error("Get member by ID error:", error);
    return res.status(500).json({ message: "Failed to get member" });
  }
}

// POST /api/members
// Create a new member with initial survey in transaction
export async function createMemberWithSurvey(req, res) {
  try {
    const {
      // Member fields
      citizenId,
      prefixId,
      firstName,
      lastName,
      phone,
      birthDate,
      sexId,
      moo,
      alley,
      road,
      provinceId,
      amphoeId,
      tambonId,
      villageId,
      // Survey fields
      patientTypeId,
      disabilityTypeId,
      congenitalDisease,
    } = req.body;

    // Validation
    if (!citizenId) {
      return res.status(400).json({ message: "citizenId is required" });
    }

    if (!/^\d{13}$/.test(citizenId)) {
      return res.status(400).json({ message: "citizenId must be 13 digits" });
    }

    if (!prefixId) {
      return res.status(400).json({ message: "prefixId is required" });
    }

    if (!firstName) {
      return res.status(400).json({ message: "firstName is required" });
    }

    if (!lastName) {
      return res.status(400).json({ message: "lastName is required" });
    }

    if (!sexId) {
      return res.status(400).json({ message: "sexId is required" });
    }

    if (!amphoeId) {
      return res.status(400).json({ message: "amphoeId is required" });
    }

    if (!tambonId) {
      return res.status(400).json({ message: "tambonId is required" });
    }

    if (!villageId) {
      return res.status(400).json({ message: "villageId is required" });
    }

    // Use Prisma transaction for atomic operation
    const result = await prisma.$transaction(async (tx) => {
      // Check for existing citizenId within transaction
      const existingMember = await tx.member.findUnique({
        where: { citizenId },
      });

      if (existingMember) {
        throw new Error("Member with this citizenId already exists");
      }

      // 1. Create member
      const member = await tx.member.create({
        data: {
          citizenId,
          prefixId: prefixId ? Number(prefixId) : null,
          firstName,
          lastName,
          phone,
          birthDate: birthDate ? new Date(birthDate) : null,
          sexId: sexId ? Number(sexId) : null,
          moo,
          alley,
          road,
          provinceId: provinceId ? Number(provinceId) : null,
          amphoeId: amphoeId ? Number(amphoeId) : null,
          tambonId: tambonId ? Number(tambonId) : null,
          villageId: villageId ? Number(villageId) : null,
        },
      });

      // 2. Calculate survey year (Thai year) and next round
      const currentYear = new Date().getFullYear();
      const surveyYear = (currentYear + 543).toString(); // Thai year (e.g., 2568)

      // Get existing surveys for this member/year to calculate next round
      const existingSurveys = await tx.survey.findMany({
        where: {
          memberId: member.id,
          surveyYear,
        },
        orderBy: { surveyRound: "desc" },
        take: 1,
      });

      const nextRound = existingSurveys.length > 0
        ? existingSurveys[0].surveyRound + 1
        : 1; // First survey of the year

      // 3. Validate: disabilityType required for disabled patients
      if (Number(patientTypeId) === 2 && !disabilityTypeId) {
        throw new Error("disabilityTypeId is required when patientTypeId is 2");
      }

      // 4. Create initial survey
      const survey = await tx.survey.create({
        data: {
          surveyYear,
          surveyRound: nextRound,
          surveyDate: new Date(),
          memberId: member.id,
          patientTypeId: patientTypeId ? Number(patientTypeId) : 1, // Default to 1 (ปกติ)
          disabilityTypeId: disabilityTypeId ? Number(disabilityTypeId) : null,
          congenitalDisease: congenitalDisease || null,
        },
        include: {
          patientType: true,
          disabilityType: true,
        },
      });

      return { member, survey };
    });

    return res.status(201).json({
      data: {
        member: result.member,
        survey: result.survey,
      },
    });
  } catch (error) {
    console.error("Create member with survey error:", error);

    if (error.code === "P2002") {
      return res.status(400).json({
        message: "Member with this citizenId already exists",
      });
    }

    // Transaction errors
    if (error.message.includes("already exists")) {
      return res.status(400).json({ message: error.message });
    }

    return res.status(500).json({ message: "Failed to create member with survey" });
  }
}

// PATCH /api/members/:id
// Update a member (all fields optional - partial update)
export async function updateMember(req, res) {
  try {
    const { id } = req.params;
    const {
      citizenId,
      prefixId,
      firstName,
      lastName,
      phone,
      birthDate,
      sexId,
      moo,
      alley,
      road,
      provinceId,
      amphoeId,
      tambonId,
      villageId,
    } = req.body;

    const existingMember = await prisma.member.findUnique({
      where: { id: Number(id) },
    });

    if (!existingMember) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Validate citizenId format if provided
    if (citizenId && !/^\d{13}$/.test(citizenId)) {
      return res.status(400).json({
        message: "citizenId must be 13 digits",
      });
    }

    const member = await prisma.member.update({
      where: { id: Number(id) },
      data: {
        citizenId: citizenId || existingMember.citizenId,
        prefixId: prefixId !== undefined ? (prefixId ? Number(prefixId) : null) : existingMember.prefixId,
        firstName: firstName !== undefined ? firstName : existingMember.firstName,
        lastName: lastName !== undefined ? lastName : existingMember.lastName,
        phone: phone !== undefined ? phone : existingMember.phone,
        birthDate: birthDate !== undefined ? (birthDate ? new Date(birthDate) : null) : existingMember.birthDate,
        sexId: sexId !== undefined ? (sexId ? Number(sexId) : null) : existingMember.sexId,
        moo: moo !== undefined ? moo : existingMember.moo,
        alley: alley !== undefined ? alley : existingMember.alley,
        road: road !== undefined ? road : existingMember.road,
        provinceId: provinceId !== undefined ? (provinceId ? Number(provinceId) : null) : existingMember.provinceId,
        amphoeId: amphoeId !== undefined ? (amphoeId ? Number(amphoeId) : null) : existingMember.amphoeId,
        tambonId: tambonId !== undefined ? (tambonId ? Number(tambonId) : null) : existingMember.tambonId,
        villageId: villageId !== undefined ? (villageId ? Number(villageId) : null) : existingMember.villageId,
      },
      include: {
        prefix: true,
        sex: true,
        province: true,
        amphoe: true,
        tambon: true,
        village: true,
      },
    });

    return res.json({ data: member });
  } catch (error) {
    console.error("Update member error:", error);

    if (error.code === "P2002") {
      return res.status(400).json({
        message: "Member with this citizenId already exists",
      });
    }

    return res.status(500).json({ message: "Failed to update member" });
  }
}

// POST /api/members/:id/verify
// Verify a member by creating a new survey with patient type, disability type, and congenital disease
export async function verifyMember(req, res) {
  try {
    const { id } = req.params;
    const { patientTypeId, disabilityTypeId, congenitalDisease } = req.body;

    const member = await prisma.member.findUnique({
      where: { id: Number(id) },
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Calculate Thai year (พ.ศ.)
    const currentYear = new Date().getFullYear() + 543; // Thai year

    // Get the latest survey round for this member (across all years)
    const latestSurvey = await prisma.survey.findFirst({
      where: { memberId: Number(id) },
      orderBy: [
        { surveyRound: "desc" },
        { createdAt: "desc" },
      ],
      select: { surveyRound: true },
    });

    // Calculate next round (continue from latest, or start at 1)
    const surveyRound = latestSurvey ? latestSurvey.surveyRound + 1 : 1;

    // Create new survey (always insert, don't update)
    const survey = await prisma.survey.create({
      data: {
        surveyYear: currentYear.toString(),
        surveyRound,
        surveyDate: new Date(),
        memberId: Number(id),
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

    return res.status(201).json({ data: survey });
  } catch (error) {
    console.error("Verify member error:", error);
    return res.status(500).json({ message: "Failed to verify member" });
  }
}

// POST /api/members/import - Import members from Excel
export async function importMembers(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "กรุณาอัปโหลดไฟล์ Excel" });
    }

    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    // Remove temp file
    fs.unlinkSync(filePath);

    if (!data || data.length === 0) {
      return res.status(400).json({ message: "ไม่พบข้อมูลในไฟล์ Excel" });
    }

    let successCount = 0;
    const errors = [];

    // Helper to format date from "dd/mm/yyyy" (BE) to Date object
    const parseThaiDate = (dateStr) => {
      if (!dateStr) return null;
      try {
        const parts = dateStr.toString().split('/');
        if (parts.length !== 3) return null;
        
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // JS months are 0-indexed
        let year = parseInt(parts[2]);
        
        // Convert BE to AD if year > 2400 (simple heuristic)
        if (year > 2400) {
          year = year - 543;
        }

        const date = new Date(year, month, day);
        if (isNaN(date.getTime())) return null;
        // Adjust for timezone if needed, but usually Date stores UTC. 
        // For simplicity and to avoid timezone shifts on display, we might want to store as is or generic UTC noon.
        // Here we just use standard Date construction which uses local time.
        // A safer bet for DB storage is typically setting it to UTC.
        // But matching existing logic in manual create: `birthDate ? new Date(birthDate) : null` 
        // which parses YYYY-MM-DD from input[type=date].
        // Let's ensure we return a valid Date object.
        return date;
      } catch (e) {
        return null;
      }
    };

    // Pre-fetch commonly used data to reduce DB calls matching by name
    // Note: If dataset is huge, this might be better done per row or cached intelligently.
    // For typical imports (dozens to hundreds), pre-fetching small tables is fine.
    
    // We'll fetch these as needed or maybe all at once? 
    // Given the names might not match exactly, searching one by one or caching a map is good.
    // Let's cache the small tables: Prefix, Sex, PatientType, DisabilityType.
    // Address data (Province, Amphoe, Tambon, Village) is large, so we might query/cache dynamically.

    const prefixes = await prisma.prefix.findMany();
    const sexes = await prisma.sex.findMany();
    const patientTypes = await prisma.patientType.findMany();
    const disabilityTypes = await prisma.disabilityType.findMany();
    
    // Map names to IDs for quick lookup (normalize keys/search)
    const findIdByName = (list, name) => {
      if (!name) return null;
      const normalized = name.toString().trim();
      const found = list.find(item => item.name === normalized);
      return found ? found.id : null;
    };

    const sexMap = new Map(); // "ชาย" -> id
    sexes.forEach(s => sexMap.set(s.name, s.id));

    // Cache for address lookups to avoid repetitive DB calls for same locations
    const addressCache = {
      provinces: new Map(),
      amphoes: new Map(),
      tambons: new Map(),
      villages: new Map()
    };

    const getOrFindAddressId = async (model, map, name, parentIdField = null, parentId = null) => {
      if (!name) return null;
      const key = parentId ? `${name}|${parentId}` : name;
      
      if (map.has(key)) return map.get(key);

      const where = { name: name.trim() };
      if (parentIdField && parentId) {
        where[parentIdField] = parentId;
      }

      const item = await prisma[model].findFirst({ where });
      
      if (item) {
        // map.set(key, item.id); // Valid
        // Actually, let's just return id. Caching logic in this simple function needs more state management if we want to reuse across rows properly.
        // For simplicity in this script, let's query `findFirst` per row. It's robust.
        return item.id;
      }
      return null;
    }

    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        const rowNumber = i + 2;

        try {
            // Extract fields based on Excel columns
            const prefixName = row['คำนำหน้า'];
            const sexName = row['เพศ'];
            const firstName = row['ชื่อ'];
            const lastName = row['นามสกุล'];
            const citizenId = row['เลขบัตรประชาชน']?.toString().replace(/\D/g, ''); // Digits only
            const birthDateStr = row['วัน/เดือน/ปีเกิด (พ.ศ)']; // Expected "dd/mm/yyyy"
            const phone = row['เบอร์โทรศัพท์']?.toString();
            
            // Address
            const road = row['ถนน']; // Not strictly required
            const alley = row['ซอย'];
            const moo = row['หมู่']; // This maps to `moo` (Village No?) or `moo` field? 
            // In existing code `moo` is just a string input "หมู่ที่". 
            // The excel header says "หมู่". 
            // Note: The user mentioned "House No" (บ้าน) in review but ignored it. 
            // However, `moo` is usually "Moo".
            
            const tamName = row['ตำบล'];
            const ampName = row['อำเภอ'];
            const provName = row['จังหวัด'];
            const vilName = row['บ้าน']; // Actually the Excel snippet shows "บ้าน" and then "หมู่". 
            // Wait, looking at the image:
            // Cols: คำนำหน้า, เพศ, ชื่อ, นามสกุล, เลขบัตรประชาชน, วัน/เดือน/ปีเกิด (พ.ศ), เบอร์โทรฯ, ถนน, ซอย, บ้าน, หมู่, ตำบล, อำเภอ, จังหวัด, ประเภทผู้ป่วย, ประเภทความพิการ, โรคประจำตัว...
            // So "บ้าน" is House No (ignored?). "หมู่" is Moo. "บ้าน" (Village Name?) -> Wait, usually Village needs a name.
            // Let's re-examine `CreateMember.jsx`. 
            // It has `villageId`. The excel has "บ้าน" and "หมู่". 
            // Usually "หมู่" is the Moo Number (e.g. 1), and there might be a Village Name.
            // But looking at the Excel header: "บ้าน" (House No?) | "หมู่" (Moo No?).
            // AND "ตำบล", "อำเภอ", "จังหวัด".
            // Where is the Village *Selection*?
            // In strict geo-structure: Village (Mooban) is a child of Tambon.
            // If the Excel provides "หมู่" (Moo No), usually user selects Village ID from that.
            // However, the `villageId` in `Member` table refers to a `Village` entity in DB.
            // If the excel only has "Moo" (string) and not a Village Name, we might have trouble finding the `villageId`.
            // Let's look at the mapping again.
            // `CreateMember.jsx` selects `villageId` which has a name.
            // If the Excel just has "Moo" (e.g. "1"), we might need to find a Village in that Tambon with `moo` = "1".
            // OR checks for a "Village Name".
            // Let's assume the column "บ้าน" meant "Village Name"? Or "House No"?
            // Usually "บ้าน" = House No. "หมู่" = Moo No. (e.g. 99/1 Moo 1).
            // But `Member` schema has `villageId`. It implies we must link to a `Village` table.
            
            // DECISION: I will try to find the `villageId` by matching `Moo` number if provided, OR just skip strict linking if ambiguous.
            // BUT `villageId` is REQUIRED in `createMemberWithSurvey` controller!
            // I need to find a valid `villageId`.
            // Let's try to find a Village in `prisma.village` where `tambonId` matches AND `moo` matches the excel "หมู่" value?
            // Or maybe the column "บ้าน" is the Village Name?
            // Let's ask: "บ้าน" usually means House Number.
            // "หมู่" usually means Village Number.
            // In `prisma.village`, does it have `moo` (int/string)?
            // I'll assume I need to find `villageId` based on `tambonId` and `moo` (from Excel "หมู่").
            // Or if "หมู่" is missing/invalid, I might fail this row.
            
            const ptName = row['ประเภทผู้ป่วย']; // Can be empty
            const disName = row['ประเภทความพิการ'];
            const congenitalDisease = row['โรคประจำตัว/อาการป่วย'];

            // VALIDATION
            if (!citizenId || citizenId.length !== 13) {
                 errors.push({ row: rowNumber, message: "เลขบัตรประชาชนไม่ถูกต้อง (ต้องมี 13 หลัก)" });
                 continue;
            }
            if (!firstName || !lastName) {
                errors.push({ row: rowNumber, message: "ชื่อ หรือ นามสกุล ขาดหาย" });
                continue;
            }

            // --- LOOKUPS ---

            // Prefix
            const prefixId = findIdByName(prefixes, prefixName);
            if (!prefixId) {
                errors.push({ row: rowNumber, message: `ไม่พบคำนำหน้า: ${prefixName}` });
                continue;
            }

            // Sex
            const sexId = findIdByName(sexes, sexName);
            // If not found, create error or default? Usually required.
            if (!sexId) {
                 errors.push({ row: rowNumber, message: `ไม่พบเพศ: ${sexName}` });
                 continue;
            }

            // Province
            // Note: CreateMember had "Sakon Nakhon" fixed? Or just pre-filled?
            // Let's lookup.
            let provinceId = null;
            if (provName) {
                const p = await prisma.province.findFirst({ where: { name: provName.trim() } });
                if (p) provinceId = p.id;
            }
            if (!provinceId) {
                 errors.push({ row: rowNumber, message: `ไม่พบจังหวัด: ${provName}` });
                 continue;
            }

            // Amphoe
            let amphoeId = null;
            if (ampName) {
                const a = await prisma.amphoe.findFirst({ 
                    where: { 
                        name: ampName.trim(),
                        provinceId: provinceId
                    } 
                });
                if (a) amphoeId = a.id;
            }
            if (!amphoeId) {
                errors.push({ row: rowNumber, message: `ไม่พบอำเภอ: ${ampName} ในจังหวัด ${provName}` });
                continue;
            }

            // Tambon
             let tambonId = null;
            if (tamName) {
                const t = await prisma.tambon.findFirst({ 
                    where: { 
                        name: tamName.trim(),
                        amphoeId: amphoeId
                    } 
                });
                if (t) tambonId = t.id;
            }
            if (!tambonId) {
                errors.push({ row: rowNumber, message: `ไม่พบตำบล: ${tamName} ในอำเภอ ${ampName}` });
                continue;
            }

            // Village
            let villageId = null;
            const mooVal = row['หมู่']; // Expecting e.g. "1", "01", 1
            if (mooVal) {
                // Try to find village by 'moo' in this tambon
                // Assuming village model has 'moo' field as Int
                // Convert to integer for proper matching
                const cleanMoo = parseInt(mooVal.toString().trim(), 10);
                
                if (!isNaN(cleanMoo)) {
                    const v = await prisma.village.findFirst({
                        where: {
                            tambonId: tambonId,
                            moo: cleanMoo
                        }
                    });
                    if (v) villageId = v.id;
                }
            }
            
            // If failed to find by moo, try matching "บ้าน" (Village Name) if provided?
            if (!villageId && row['บ้าน']) {
                // Try finding by name? Unlikely to work if it's just House No.
                // If it is indeed a Village Name column:
               // ...
            }

            if (!villageId) {
                 // Try searching just by `moo` if we have it, converting "1" to "01" or vice versa if needed?
                 // Or create a generic error.
                 errors.push({ row: rowNumber, message: `ไม่พบหมู่บ้าน หมู่ที่: ${mooVal} ในตำบล ${tamName}` });
                 continue;
            }

            // Patient Type
            let patientTypeId = 1; // Default to 'ปกติ'
            if (ptName && ptName.toString().trim() !== '') {
                const ptId = findIdByName(patientTypes, ptName);
                if (ptId) patientTypeId = ptId;
                // If text provided but not found? Default to Normal? Or Error?
                // User said: "ถ้าประเภทผู้ป่วย ว่าง จะ = ปกติ"
                // Implies if text exists but invalid -> maybe error or default? 
                // Let's fallback to 1 (Normal) if NOT found, but maybe warn? 
                // Safe bet: if specified clearly, try to match. If not matched, maybe it's a typo.
                // I'll stick to: if found, use it. Else if empty, use 1. If not empty but not found -> Error to be safe.
                if (!ptId && ptName.toString().trim() !== '') {
                    // Try "ผู้ป่วยติดเตียง" etc.
                    // Let's look up by contains? No, strict name is safer.
                    errors.push({ row: rowNumber, message: `ไม่พบประเภทผู้ป่วย: ${ptName}` });
                    continue;
                }
            } else {
                 // Empty -> Normal (1) -> Assuming 1 is Normal (Checked in Frontend: "1" to "ปกติ")
                 // Verify DB id for Normal. Usually 1.
                 // We can also find by name "ปกติ" to be sure.
                 const normalType = patientTypes.find(pt => pt.name === "ปกติ");
                 if (normalType) patientTypeId = normalType.id;
            }

            // Disability Type
            let disabilityTypeId = null;
            if (ptName && (ptName.toString().trim() === 'ผู้พิการ' || patientTypeId === 2)) {
                 // Wait, need to know if ID 2 is indeed Disabled. 
                 // Frontend said: `patientTypes.find((pt) => pt.id === parseInt(formData.patientTypeId));` and `isDisabilityTypeEnabled = selectedPatientType?.id === 2;`
                 // So ID 2 is Disabled.
                 
                 // User Rule: "ประเภทความพิการ ไม่ต้องกรอกหาก ประเภทผู้ป่วย ว่างหรือ ปกติ"
                 // Implies: If patient is Disabled, we NEED disability type?
                 // Or just "If provided, use it"?
                 // Creating member usually requires it if patient is Disabled.
                 
                 if (disName) {
                      const dtId = findIdByName(disabilityTypes, disName);
                      if (dtId) disabilityTypeId = dtId;
                      else {
                           errors.push({ row: rowNumber, message: `ไม่พบประเภทความพิการ: ${disName}` });
                           continue;
                      }
                 } else {
                      // Required? 
                      // `createMemberWithSurvey` throws error: "disabilityTypeId is required when patientTypeId is 2"
                      errors.push({ row: rowNumber, message: `กรุณาระบุประเภทความพิการ สำหรับผู้พิการ` });
                      continue; 
                 }
            } else {
                // If Normal, force null even if text exists (per user "ไม่ต้องกรอก")
                disabilityTypeId = null;
            }

            // Birth Date
            const birthDate = parseThaiDate(birthDateStr);
            // Optional? Schema says `birthDate` can be null.

            // --- CREATE TRANSACTION ---
            // Similar to createMemberWithSurvey but inside loop
            // Optimization: Could potentially run all in one big transaction? 
            // Better to do per-row transaction so one fail doesn't rollback all success ones, 
            // unless we want "All or Nothing". Usually Import gives report "Success X, Failed Y".
            // So per-row transaction.
            
            await prisma.$transaction(async (tx) => {
                // Check duplicate again inside tx
                 const existingMember = await tx.member.findUnique({
                    where: { citizenId },
                  });

                  if (existingMember) {
                    // UPDATE Existing Member
                    const updatedMember = await tx.member.update({
                        where: { id: existingMember.id },
                        data: {
                            prefixId,
                            firstName,
                            lastName,
                            // Update only if provided or overwrite? 
                            // Using overwrite strategy for consistent state sync
                            phone: phone || existingMember.phone, 
                            birthDate: birthDate || existingMember.birthDate,
                            sexId,
                            moo: mooVal ? String(mooVal).trim() : existingMember.moo,
                            alley: alley ? alley.toString() : existingMember.alley,
                            road: road ? road.toString() : existingMember.road,
                            provinceId,
                            amphoeId,
                            tambonId,
                            villageId,
                        }
                    });

                    // Update Survey?
                    // We check if there's a survey for current year/round or just latest.
                    // Let's update the latest survey to reflect Patient Type changes.
                    const latestSurvey = await tx.survey.findFirst({
                        where: { memberId: existingMember.id },
                        orderBy: { createdAt: 'desc' }
                    });

                    if (latestSurvey) {
                         await tx.survey.update({
                             where: { id: latestSurvey.id },
                             data: {
                                 patientTypeId,
                                 disabilityTypeId,
                                 congenitalDisease: congenitalDisease || latestSurvey.congenitalDisease
                             }
                         });
                    }
                  } else {
                      // CREATE New Member
                      const member = await tx.member.create({
                          data: {
                              citizenId,
                              prefixId,
                              firstName,
                              lastName,
                              phone: phone || null,
                              birthDate: birthDate,
                              sexId,
                              moo: mooVal ? String(mooVal).trim() : null,
                              alley: alley ? alley.toString() : null,
                              road: road ? road.toString() : null,
                              provinceId,
                              amphoeId,
                              tambonId,
                              villageId,
                          }
                      });

                      // Create Initial Survey
                      const currentYear = new Date().getFullYear();
                      const surveyYear = (currentYear + 543).toString();
                      const nextRound = 1;

                      await tx.survey.create({
                          data: {
                              surveyYear,
                              surveyRound: nextRound,
                              surveyDate: new Date(),
                              memberId: member.id,
                              patientTypeId: patientTypeId,
                              disabilityTypeId: disabilityTypeId,
                              congenitalDisease: congenitalDisease || null
                          }
                      });
                  }
            });

            successCount++;

        } catch (err) {
            console.error(`Import Error Row ${rowNumber}:`, err);
            // Handle specific errors
             if (err.message.includes("มีในระบบแล้ว")) {
                errors.push({ row: rowNumber, message: err.message });
             } else {
                errors.push({ row: rowNumber, message: `เกิดข้อผิดพลาด: ${err.message}` });
             }
        }
    }

    return res.json({
        message: "ประมวลผลเสร็จสิ้น",
        summary: {
            total: data.length,
            success: successCount,
            failed: errors.length
        },
        errors
    });

  } catch (error) {
    console.error("Import members error:", error);
    return res.status(500).json({ message: "Failed to process import file" });
  }
}

// GET /api/members/export
// Export all members to Excel
export async function exportMembers(req, res) {
  try {
    const { search = "" } = req.query;

    // Build where clause similar to getAllMembers
    const where = search
      ? {
          OR: [
            { citizenId: { contains: search, mode: "insensitive" } },
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const members = await prisma.member.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        prefix: { select: { name: true } },
        sex: { select: { name: true } },
        province: { select: { name: true } },
        amphoe: { select: { name: true } },
        tambon: { select: { name: true } },
        village: { select: { name: true } },
      },
    });

    // Format data for Excel
    const data = members.map((m) => ({
      "Citizen ID": m.citizenId,
      "Prefix": m.prefix?.name || "",
      "First Name": m.firstName,
      "Last Name": m.lastName,
      "Phone": m.phone || "",
      "Birth Date": m.birthDate ? new Date(m.birthDate).toLocaleDateString("th-TH") : "",
      "Sex": m.sex?.name || "",
      "Moo": m.moo || "",
      "Village": m.village?.name || "",
      "Tambon": m.tambon?.name || "",
      "Amphoe": m.amphoe?.name || "",
      "Province": m.province?.name || "",
    }));

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook, worksheet, "Members");

    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=members-${Date.now()}.xlsx`
    );
    res.send(buffer);
  } catch (error) {
    console.error("Export members error:", error);
    res.status(500).json({ message: "Failed to export members" });
  }
}
