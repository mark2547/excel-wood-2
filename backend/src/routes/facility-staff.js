import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";
import excelUpload from "../middlewares/excel-upload.js";
import {
  getFacilityStaff,
  getFacilityStaffById,
  createFacilityStaff,
  updateFacilityStaff,
  importFacilityStaff,
  exportFacilityStaff
} from "../controllers/facility-staff.js";

const router = Router();

router.use(authenticate);

// Excel import route - must come before other POST routes
router.post(
  "/upload-excel",
  requirePermission("facility_staff:create"),
  excelUpload.single("file"),
  importFacilityStaff
);

router.get("/export", requirePermission("facility_staff:view"), exportFacilityStaff);

router.get("/", requirePermission("facility_staff:view"), getFacilityStaff);
router.get(
  "/:id",
  requirePermission("facility_staff:view"),
  getFacilityStaffById
);
router.post(
  "/",
  requirePermission("facility_staff:create"),
  createFacilityStaff
);
router.patch(
  "/:id",
  requirePermission("facility_staff:update"),
  updateFacilityStaff
);

export default router;
