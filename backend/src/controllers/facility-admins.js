import prisma from "../libs/prisma.js";
import { hashPassword } from "../libs/password.js";
import xlsx from "xlsx";
import fs from "fs";

// POST /facility-admins/import - นำเข้าข้อมูล Facility Admin จาก Excel
export async function importFacilityAdmins(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "กรุณาอัปโหลดไฟล์ Excel" });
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
    
    // Get Facility Admin role
    const facilityAdminRole = await prisma.role.findFirst({
        where: { name: "FACILITY_ADMIN" },
    });

    if (!facilityAdminRole) {
        return res.status(500).json({ message: "Facility Admin role not found" });
    }

    // Cache prefixes and facilities to reduce DB calls (optional but good for perf)
    // For simplicity, we might query per row or fetch all first. 
    // Given potentially messy names, fetching strictly by name per row is safer.

    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        const rowNumber = i + 2; // Excel header is row 1

        // 1. Extract & Map fields
        // Column names based on user image:
        // ชื่อผู้ใช้ (username), รหัสผ่าน, คำนำหน้า, ชื่อ, นามสกุล, เบอร์โทร, อีเมล, หน่วยงาน, สถานะการใช้งาน
        
        const username = row['ชื่อผู้ใช้ (username)'];
        const passwordRaw = row['รหัสผ่าน']?.toString();
        const prefixName = row['คำนำหน้า'];
        const fname = row['ชื่อ'];
        const lname = row['นามสกุล'];
        const phone = row['เบอร์โทร']?.toString();
        const email = row['อีเมล'];
        const facilityName = row['หน่วยงาน'];
        const statusStr = row['สถานะการใช้งาน']; // เปิด/ปิด - default เปิด

        // 2. Validate Required
        if (!username || !passwordRaw || !fname || !lname || !facilityName) {
            errors.push({ row: rowNumber, message: "ข้อมูลไม่ครบถ้วน (ต้องมี ชื่อผู้ใช้, รหัสผ่าน, ชื่อ, นามสกุล, หน่วยงาน)" });
            continue;
        }

        try {
            // 3. Status
            const isActive = statusStr === 'ปิด' ? false : true;

            // 4. Find Prefix
            let prefixId = null;
            if (prefixName) {
                const prefix = await prisma.prefix.findFirst({
                    where: { name: prefixName.trim() }
                });
                if (prefix) prefixId = prefix.id;
            }

            // 5. Find Facility
            // Try searching by name exactly first
            const facility = await prisma.facility.findFirst({
                where: { 
                    name: facilityName.trim()
                }
            });

            if (!facility) {
                errors.push({ row: rowNumber, message: `ไม่พบหน่วยงานชื่อ "${facilityName}"` });
                continue;
            }

            // 6. Check Username Duplicate
            // 6. Check Username & Process
            const existingUser = await prisma.user.findUnique({
                where: { username: username.toString().toLowerCase().trim() }
            });

            const hashedPassword = await hashPassword(passwordRaw.toString());

            if (existingUser) {
                // Update Existing Admin
                await prisma.user.update({
                    where: { id: existingUser.id },
                    data: {
                        fname: fname.toString().trim(),
                        lname: lname.toString().trim(),
                        phone: phone ? phone.toString().trim() : existingUser.phone,
                        email: email ? email.toString().trim() : existingUser.email,
                        password: hashedPassword,
                        facilityId: facility.id,
                        prefixId: prefixId || existingUser.prefixId,
                        isActive: isActive,
                    }
                });
                successCount++;
            } else {
                // Create New Admin
                await prisma.user.create({
                    data: {
                        username: username.toString().toLowerCase().trim(),
                        password: hashedPassword,
                        fname: fname.toString().trim(),
                        lname: lname.toString().trim(),
                        phone: phone ? phone.toString().trim() : null,
                        email: email ? email.toString().trim() : null,
                        facilityId: facility.id,
                        prefixId: prefixId,
                        isActive: isActive,
                        userRole: {
                            create: {
                                roleId: facilityAdminRole.id,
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
    console.error("Import facility admins error:", error);
    return res.status(500).json({ message: "Failed to process import file" });
  }
}


// GET /facility-admins - ดูรายการแอดมินของ รพสต. ทั้งหมด (Facility Admin) with pagination & search
export async function getFacilityAdmins(req, res) {
  try {
    const { search = "" } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Get users with Facility Admin role
    const facilityAdminRole = await prisma.role.findFirst({
      where: { name: "FACILITY_ADMIN" },
    });

    if (!facilityAdminRole) {
      return res.json({
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      });
    }

    const usersWithRole = await prisma.user.findMany({
      where: {
        userRole: {
          some: {
            roleId: facilityAdminRole.id,
          },
        },
        ...(search && {
          facility: {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                code: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          },
        }),
      },
      select: {
        id: true,
        username: true,
        fname: true,
        lname: true,
        phone: true,
        email: true,
        isActive: true,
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
            code: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
      skip,
      take: limit,
    });

    // Get total count
    const total = await prisma.user.count({
      where: {
        userRole: {
          some: {
            roleId: facilityAdminRole.id,
          },
        },
        ...(search && {
          facility: {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                code: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          },
        }),
      },
    });

    return res.json({
      data: usersWithRole,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get facility admins error:", error);
    return res.status(500).json({ message: "Failed to fetch facility admins" });
  }
}

// GET /facility-admins/:id - ดูข้อมูลแอดมิน รพสต. 1 คน
export async function getFacilityAdminById(req, res) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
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

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userRoles = user.userRole.map((ur) => ur.role.name);
    if (!userRoles.includes("FACILITY_ADMIN")) {
      return res.status(400).json({ message: "User is not a facility admin" });
    }

    return res.json(user);
  } catch (error) {
    console.error("Get facility admin error:", error);
    return res.status(500).json({ message: "Failed to fetch user" });
  }
}

// POST /facility-admins - สร้างแอดมิน รพสต. ใหม่
export async function createFacilityAdmin(req, res) {
  try {
    const { username, password, fname, lname, phone, email, facilityId, prefixId } =
      req.body;

    console.log("🔍 Received data:", {
      username,
      password: password ? "***" : undefined,
      fname,
      lname,
      facilityId,
      phone,
      email,
      prefixId,
      body: req.body,
    })

    // Validate required fields
    if (!username || !password || !fname || !lname || !facilityId) {
      return res.status(400).json({
        message: "Missing required fields",
        required: ["username", "password", "fname", "lname", "facilityId"],
        received: { username: !!username, password: !!password, fname: !!fname, lname: !!lname, facilityId: !!facilityId }
      });
    }

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(400).json({ message: "มีชื่อผู้ใช้นี้แล้วในระบบ (username)" });
    }

    // Validate facility exists
    const facility = await prisma.facility.findUnique({
      where: { id: Number(facilityId) },
    });

    if (!facility) {
      return res.status(404).json({ message: "Facility not found" });
    }

    // Get Facility Admin role
    const facilityAdminRole = await prisma.role.findFirst({
      where: { name: "FACILITY_ADMIN" },
    });

    if (!facilityAdminRole) {
      return res.status(500).json({ message: "Facility Admin role not found" });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create admin user with role assignment
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        fname,
        lname,
        phone,
        email,
        facilityId: Number(facilityId),
        prefixId: prefixId ? Number(prefixId) : null,
        userRole: {
          create: {
            roleId: facilityAdminRole.id,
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
      },
    });

    return res.status(201).json(user);
  } catch (error) {
    console.error("Create facility admin error:", error);

    // Handle unique constraint violation on username
    if (error.code === "P2002" && error.meta?.target?.includes("username")) {
      return res.status(400).json({ message: "มีชื่อผู้ใช้นี้แล้วในระบบ" });
    }

    return res.status(500).json({ message: "Failed to create user" });
  }
}

// PUT /facility-admins/:id - แก้ไขข้อมูลแอดมิน รพสต.
export async function updateFacilityAdmin(req, res) {
  try {
    const { id } = req.params;
    const {
      username,
      password,
      fname,
      lname,
      phone,
      email,
      facilityId,
      isActive,
      prefixId,
    } = req.body;

    // Check if user exists and is admin
    const existingUser = await prisma.user.findUnique({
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

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const userRoles = existingUser.userRole.map((ur) => ur.role.name);
    if (!userRoles.includes("FACILITY_ADMIN")) {
      return res.status(400).json({ message: "User is not a facility admin" });
    }

    // Check username uniqueness (if changing)
    if (username && username !== existingUser.username) {
      const usernameExists = await prisma.user.findUnique({
        where: { username },
      });

      if (usernameExists) {
        return res.status(400).json({ message: "Username already exists" });
      }
    }

    // Validate facility (if changing)
    if (facilityId && facilityId !== existingUser.facilityId) {
      const facility = await prisma.facility.findUnique({
        where: { id: Number(facilityId) },
      });

      if (!facility) {
        return res.status(404).json({ message: "Facility not found" });
      }
    }

    // Prepare update data
    const updateData = {
      ...(username && { username }),
      ...(fname && { fname }),
      ...(lname && { lname }),
      ...(phone !== undefined && { phone }),
      ...(email !== undefined && { email }),
      ...(facilityId && { facilityId: Number(facilityId) }),
      ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      ...(prefixId !== undefined && {
        prefixId: prefixId ? Number(prefixId) : null,
      }),
    };

    // Hash password if provided
    if (password) {
      updateData.password = await hashPassword(password);
    }

    // Update user
    const user = await prisma.user.update({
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
      },
    });

    return res.json(user);
  } catch (error) {
    console.error("Update facility admin error:", error);
    return res.status(500).json({ message: "Failed to update user" });
  }
}

// GET /api/facility-admins/export
// Export facility admins to Excel
export async function exportFacilityAdmins(req, res) {
  try {
    const { search = "" } = req.query;

    const facilityAdminRole = await prisma.role.findFirst({
      where: { name: "FACILITY_ADMIN" },
    });

    if (!facilityAdminRole) {
        return res.status(500).json({ message: "Facility Admin role not found" });
    }

    const where = {
        userRole: {
          some: {
            roleId: facilityAdminRole.id,
          },
        },
    };

    if (search) {
        where.AND = [
            {
                facility: {
                    OR: [
                      { name: { contains: search, mode: "insensitive" } },
                      { code: { contains: search, mode: "insensitive" } },
                    ],
                }
            }
        ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { id: "desc" },
      include: {
        prefix: { select: { name: true } },
        facility: { select: { name: true, code: true } },
      },
    });

    const data = users.map((u) => ({
      "Username": u.username,
      "Name": `${u.prefix?.name || ''}${u.fname} ${u.lname}`,
      "Phone": u.phone || "",
      "Email": u.email || "",
      "Facility": u.facility?.name || "",
      "Status": u.isActive ? "Active" : "Inactive"
    }));

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(workbook, worksheet, "Admins");

    const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=facility-admins-${Date.now()}.xlsx`
    );
    res.send(buffer);

  } catch (error) {
    console.error("Export facility admins error:", error);
    res.status(500).json({ message: "Failed to export admins" });
  }
}

