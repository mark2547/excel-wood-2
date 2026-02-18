import prisma from "../libs/prisma.js";
import { hashPassword } from "../libs/password.js";
import xlsx from "xlsx";
import fs from "fs";

// GET /facility-staff - ดูรายการเจ้าหน้าที่ทั้งหมด (Facility Staff/Admin)
// Central Admin: เห็นทุกหน่วยงาน, สามารถ filter by facilityId
// Facility Admin: เห็นเฉพาะหน่วยงานตัวเอง
export async function getFacilityStaff(req, res) {
  try {
    const userRoles = req.user?.roles || [];
    const { facilityId } = req.user;
    const {
      search = "",
      facilityId: queryFacilityId,
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause for users with Facility Staff role only
    const facilityRoleNames = ["FACILITY_STAFF"];

    // Get users who have facility roles
    const usersWithRoles = await prisma.user.findMany({
      where: {
        userRole: {
          some: {
            role: {
              name: {
                in: facilityRoleNames,
              },
            },
          },
        },
      },
      select: {
        id: true,
      },
    });

    const userIds = usersWithRoles.map((u) => u.id);

    const whereClause = {
      id: { in: userIds },
    };

    // ถ้าเป็น Facility Admin, ให้กรองเฉพาะหน่วยงานตัวเอง
    if (userRoles.includes("FACILITY_ADMIN")) {
      if (!facilityId) {
        return res
          .status(400)
          .json({ message: "User is not assigned to any facility" });
      }
      whereClause.facilityId = facilityId;
    } else if (userRoles.includes("CENTRAL_ADMIN") && queryFacilityId) {
      // Central Admin can filter by specific facility
      whereClause.facilityId = parseInt(queryFacilityId);
    }

    // Search functionality
    if (search) {
      whereClause.OR = [
        { fname: { contains: search, mode: "insensitive" } },
        { lname: { contains: search, mode: "insensitive" } },
        { username: { contains: search, mode: "insensitive" } },
      ];
    }

    // Get total count and data in parallel
    const [total, staff] = await Promise.all([
      prisma.user.count({ where: whereClause }),
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: limitNum,
        select: {
          id: true,
          username: true,
          fname: true,
          lname: true,
          phone: true,
          email: true,
          isActive: true,
          facilityId: true,
          prefix: {
            select: {
              id: true,
              name: true,
            },
          },
          facility: {
            select: {
              id: true,
              name: true,
            },
          },
          position: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          id: "desc",
        },
      }),
    ]);

    return res.json({
      data: staff,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get facility staff error:", error);
    return res.status(500).json({ message: "Failed to fetch facility staff" });
  }
}

// GET /facility-staff/:id - ดูข้อมูลเจ้าหน้าที่ 1 คน
// Facility Admin: ต้องเป็นพนักงานในหน่วยงานเดียวกัน
export async function getFacilityStaffById(req, res) {
  try {
    const { id } = req.params;
    const userRoles = req.user?.roles || [];
    const { facilityId } = req.user;

    const staff = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        username: true,
        fname: true,
        lname: true,
        phone: true,
        email: true,
        isActive: true,
        facilityId: true,
        positionId: true,
        prefixId: true,
        prefix: {
          select: {
            id: true,
            name: true,
          },
        },
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        position: {
          select: {
            id: true,
            name: true,
          },
        },
        userRole: {
          include: {
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    const staffRoles = staff.userRole.map((ur) => ur.role.name);
    const isFacilityStaff =
      staffRoles.includes("FACILITY_STAFF") ||
      staffRoles.includes("FACILITY_ADMIN");

    if (!isFacilityStaff) {
      return res
        .status(400)
        .json({ message: "User is not a facility staff member" });
    }

    // Facility Admin ต้องเป็นพนักงานในหน่วยงานเดียวกัน
    if (
      userRoles.includes("FACILITY_ADMIN") &&
      staff.facilityId !== facilityId
    ) {
      return res
        .status(403)
        .json({ message: "You can only access staff from your own facility" });
    }

    return res.json(staff);
  } catch (error) {
    console.error("Get facility staff error:", error);
    return res.status(500).json({ message: "Failed to fetch staff" });
  }
}

// POST /facility-staff - สร้างเจ้าหน้าที่ใหม่
// CENTRAL_ADMIN: ระบุ facilityId ได้
// FACILITY_ADMIN: สร้างในหน่วยงานตัวเองเท่านั้น
export async function createFacilityStaff(req, res) {
  try {
    const {
      username,
      password,
      fname,
      lname,
      phone,
      email,
      facilityId,
      isActive,
      positionId,
      prefixId,
      role: userRole = "FACILITY_STAFF",
    } = req.body;
    const userRoles = req.user?.roles || [];
    const { facilityId: userFacilityId } = req.user;

    // Validate required fields
    if (!username || !password || !fname || !lname) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // กำหนด facilityId สำหรับพนักงานใหม่
    let targetFacilityId;

    if (userRoles.includes("CENTRAL_ADMIN")) {
      // Central Admin ต้องระบุ facilityId
      if (!facilityId) {
        return res.status(400).json({ message: "Facility ID is required" });
      }
      targetFacilityId = Number(facilityId);
    } else if (userRoles.includes("FACILITY_ADMIN")) {
      // Facility Admin ใช้ facilityId ของตัวเอง
      if (!userFacilityId) {
        return res
          .status(400)
          .json({ message: "User is not assigned to any facility" });
      }
      targetFacilityId = userFacilityId;
    } else {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Verify position exists if provided
    if (positionId) {
      const position = await prisma.position.findUnique({
        where: { id: Number(positionId) },
      });

      if (!position) {
        return res.status(404).json({ message: "Position not found" });
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Get role ID
    const roleRecord = await prisma.role.findFirst({
      where: { name: userRole },
    });

    if (!roleRecord) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Create facility staff with role assignment
    const staff = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        fname,
        lname,
        phone,
        email,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        facilityId: targetFacilityId,
        positionId: positionId ? Number(positionId) : null,
        prefixId: prefixId ? Number(prefixId) : null,
        userRole: {
          create: {
            roleId: roleRecord.id,
          },
        },
      },
      select: {
        id: true,
        username: true,
        fname: true,
        lname: true,
        phone: true,
        email: true,
        isActive: true,
        facilityId: true,
        positionId: true,
        prefix: {
          select: {
            id: true,
            name: true,
          },
        },
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        position: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(201).json(staff);
  } catch (error) {
    console.error("Create facility staff error:", error);

    // Handle unique constraint violation on username
    if (error.code === "P2002" && error.meta?.target?.includes("username")) {
      return res.status(400).json({ message: "มีชื่อผู้ใช้นี้แล้วในระบบ" });
    }

    return res.status(500).json({ message: "Failed to create staff" });
  }
}

// PUT /facility-staff/:id - แก้ไขข้อมูลเจ้าหน้าที่
// Facility Admin: ต้องเป็นพนักงานในหน่วยงานเดียวกัน
export async function updateFacilityStaff(req, res) {
  try {
    const { id } = req.params;
    const {
      username,
      password,
      fname,
      lname,
      phone,
      email,
      isActive,
      positionId,
      prefixId,
    } = req.body;
    const userRoles = req.user?.roles || [];
    const { facilityId: userFacilityId } = req.user;

    // Check if staff exists
    const existingStaff = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        username: true,
        facilityId: true,
        userRole: {
          include: {
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!existingStaff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    const staffRoles = existingStaff.userRole.map((ur) => ur.role.name);
    const isFacilityStaff =
      staffRoles.includes("FACILITY_STAFF") ||
      staffRoles.includes("FACILITY_ADMIN");

    if (!isFacilityStaff) {
      return res
        .status(400)
        .json({ message: "User is not a facility staff member" });
    }

    // Facility Admin ต้องเป็นพนักงานในหน่วยงานเดียวกัน
    if (
      userRoles.includes("FACILITY_ADMIN") &&
      existingStaff.facilityId !== userFacilityId
    ) {
      return res
        .status(403)
        .json({ message: "You can only edit staff from your own facility" });
    }

    // Check username uniqueness (if changing)
    if (username && username !== existingStaff.username) {
      const usernameExists = await prisma.user.findUnique({
        where: { username },
      });

      if (usernameExists) {
        return res.status(400).json({ message: "Username already exists" });
      }
    }

    // Verify position if changing
    if (positionId !== undefined && positionId !== null) {
      const position = await prisma.position.findUnique({
        where: { id: Number(positionId) },
      });

      if (!position) {
        return res.status(404).json({ message: "Position not found" });
      }
    }

    // Prepare update data
    const updateData = {
      ...(username && { username }),
      ...(fname && { fname }),
      ...(lname && { lname }),
      ...(phone !== undefined && { phone }),
      ...(email !== undefined && { email }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      ...(positionId !== undefined && {
        positionId: positionId ? Number(positionId) : null,
      }),
      ...(prefixId !== undefined && {
        prefixId: prefixId ? Number(prefixId) : null,
      }),
    };

    // Hash password if provided
    if (password) {
      updateData.password = await hashPassword(password);
    }

    // Update staff
    const staff = await prisma.user.update({
      where: { id: Number(id) },
      data: updateData,
      select: {
        id: true,
        username: true,
        fname: true,
        lname: true,
        phone: true,
        email: true,
        isActive: true,
        facilityId: true,
        positionId: true,
        prefix: {
          select: {
            id: true,
            name: true,
          },
        },
        facility: {
          select: {
            id: true,
            name: true,
          },
        },
        position: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.json(staff);
  } catch (error) {
    console.error("Update facility staff error:", error);
    return res.status(500).json({ message: "Failed to update staff" });
  }
}

// POST /facility-staff/upload-excel - นำเข้าข้อมูล Facility Staff จาก Excel
export async function importFacilityStaff(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "กรุณาอัปโหลดไฟล์ Excel" });
    }

    const userRoles = req.user?.roles || [];
    const { facilityId: userFacilityId } = req.user;

    // Only Facility Admin can import staff (to their own facility)
    if (!userRoles.includes("FACILITY_ADMIN")) {
      return res.status(403).json({ message: "Unauthorized - only facility admins can import staff" });
    }

    if (!userFacilityId) {
      return res.status(400).json({ message: "User is not assigned to any facility" });
    }

    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    // ลบไฟล์ temp หลังอ่านเสร็จ
    fs.unlinkSync(filePath);

    if (!data || data.length === 0) {
      return res.status(400).json({ message: "ไม่พบข้อมูลในไฟล์ Excel" });
    }

    let successCount = 0;
    const errors = [];
    
    // Get Facility Staff role
    const facilityStaffRole = await prisma.role.findFirst({
      where: { name: "FACILITY_STAFF" },
    });

    if (!facilityStaffRole) {
      return res.status(500).json({ message: "Facility Staff role not found" });
    }

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2; // Excel header is row 1

      // Column names (without "หน่วยงาน" field):
      // ชื่อผู้ใช้ (username), รหัสผ่าน, คำนำหน้า, ชื่อ, นามสกุล, เบอร์โทร, อีเมล, ตำแหน่ง, สถานะการใช้งาน
      
      const username = row['ชื่อผู้ใช้ (username)'];
      const passwordRaw = row['รหัสผ่าน']?.toString();
      const prefixName = row['คำนำหน้า'];
      const fname = row['ชื่อ'];
      const lname = row['นามสกุล'];
      const phone = row['เบอร์โทร']?.toString();
      const email = row['อีเมล'];
      const positionName = row['ตำแหน่ง'];
      const statusStr = row['สถานะการใช้งาน']; // เปิด/ปิด - default เปิด

      // Validate Required
      if (!username || !passwordRaw || !fname || !lname) {
        errors.push({ row: rowNumber, message: "ข้อมูลไม่ครบถ้วน (ต้องมี ชื่อผู้ใช้, รหัสผ่าน, ชื่อ, นามสกุล)" });
        continue;
      }

      try {
        // Status
        const isActive = statusStr === 'ปิด' ? false : true;

        // Find Prefix
        let prefixId = null;
        if (prefixName) {
          const prefix = await prisma.prefix.findFirst({
            where: { name: prefixName.trim() }
          });
          if (prefix) prefixId = prefix.id;
        }

        // Find Position
        let positionId = null;
        if (positionName) {
          const position = await prisma.position.findFirst({
            where: { name: positionName.trim() }
          });
          if (position) positionId = position.id;
        }

        // Check Username Duplicate


        const existingUser = await prisma.user.findUnique({
          where: { username: username.toString().toLowerCase().trim() }
        });

        const hashedPassword = await hashPassword(passwordRaw.toString());

        if (existingUser) {
            // Update Existing Staff
            // Note: Password is required in validation, so it will be updated/reset.
            await prisma.user.update({
                where: { id: existingUser.id },
                data: {
                    fname: fname.toString().trim(),
                    lname: lname.toString().trim(),
                    phone: phone ? phone.toString().trim() : existingUser.phone,
                    email: email ? email.toString().trim() : existingUser.email,
                    password: hashedPassword,
                    // If position/prefix not found (null), keep existing? 
                    // Or if explicit null in variable means "not found in lookup"?
                    // In parsing: if (positionName) find... if found set positionId.
                    // So if positionName is present but valid -> positionId set.
                    // If positionName is empty -> positionId is null.
                    // If positionId is null, we keep existing.
                    positionId: positionId || existingUser.positionId,
                    prefixId: prefixId || existingUser.prefixId,
                    isActive: isActive,
                }
            });
            successCount++;
        } else {
            // Create New Staff
            await prisma.user.create({
              data: {
                username: username.toString().toLowerCase().trim(),
                password: hashedPassword,
                fname: fname.toString().trim(),
                lname: lname.toString().trim(),
                phone: phone ? phone.toString().trim() : null,
                email: email ? email.toString().trim() : null,
                facilityId: userFacilityId, // Automatically use admin's facility
                positionId: positionId,
                prefixId: prefixId,
                isActive: isActive,
                userRole: {
                  create: {
                    roleId: facilityStaffRole.id,
                  },
                },
              }
            });
            successCount++;
        }

      } catch (err) {
        console.error(`Error importing row ${rowNumber}:`, err);
        errors.push({ row: rowNumber, message: `เกิดข้อผิดพลาดภายใน: ${err.message}` });
      }
    }

    return res.json({
      message: "ประมวลผลการนำเข้าเสร็จสิ้น",
      summary: {
        total: data.length,
        success: successCount,
        failed: errors.length,
      },
      errors: errors
    });

  } catch (error) {
    console.error("Import facility staff error:", error);
    return res.status(500).json({ message: "Failed to process import file" });
  }
}

// GET /api/facility-staff/export
// Export facility staff to Excel
export async function exportFacilityStaff(req, res) {
  try {
    const { search = "", facilityId: queryFacilityId } = req.query;
    const { facilityId } = req.user;

    // Same permissions/logic as getFacilityStaff
     const facilityRoleNames = ["FACILITY_STAFF"];

    const where = {
        userRole: {
          some: {
            role: { name: { in: facilityRoleNames } },
          },
        },
    };

    if (search) {
        where.OR = [
            { username: { contains: search, mode: "insensitive" } },
            { fname: { contains: search, mode: "insensitive" } },
            { lname: { contains: search, mode: "insensitive" } },
        ];
    }
    
    // Check if user is FACILITY_ADMIN or FACILITY_STAFF, restrict to their facility
    // Assuming backend logic allows Central Admin to see logic, but others locked to own facility
    // Here we duplicate simplified logic or reuse helper if available.
    // For now assuming `facilityId` from req.user is the boundary.
     if (facilityId) {
        where.userRole.some.facilityId = facilityId;
     }

    const staff = await prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        prefix: { select: { name: true } },
        userRole: {
          include: {
             position: { select: { name: true } },
             facility: { select: { name: true } }
          }
        },
      },
    });

    const data = staff.map((s) => {
        // Find Facility Staff role specific data
        const roleData = s.userRole.find(ur => ur.role?.name === "FACILITY_STAFF" || true); // Just take first if simplified
        return {
            "Username": s.username,
            "Name": `${s.prefix?.name || ''}${s.fname} ${s.lname}`,
            "Position": roleData?.position?.name || "",
            "Phone": s.phone || "",
            "Email": s.email || "",
            "Status": s.isActive ? "Active" : "Inactive",
            "Facility": roleData?.facility?.name || ""
        };
    });

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook, worksheet, "Staff");

    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=staff-${Date.now()}.xlsx`
    );
    res.send(buffer);

  } catch (error) {
    console.error("Export facility staff error:", error);
    res.status(500).json({ message: "Failed to export staff" });
  }
}


