import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";
import excelUpload from "../middlewares/excel-upload.js";
import {
  getFacilityAdmins,
  getFacilityAdminById,
  createFacilityAdmin,
  updateFacilityAdmin,
  importFacilityAdmins,
  exportFacilityAdmins,
} from "../controllers/facility-admins.js";

const router = Router();

router.use(authenticate);

router.post(
  "/upload-excel",
  (req, res, next) => {
    console.log("DEBUG: Hit /upload-excel route");
    next();
  },
  requirePermission("facility_admin:create"),
  (req, res, next) => {
    console.log("DEBUG: Passed permission check");
    next();
  },
  excelUpload.single("file"),
  (req, res, next) => {
    console.log("DEBUG: Handled file upload");
    next();
  },
  importFacilityAdmins
);

router.get("/export", requirePermission("facility_admin:view"), exportFacilityAdmins);

router.get("/", requirePermission("facility_admin:view"), getFacilityAdmins);
router.get(
  "/:id",
  requirePermission("facility_admin:view"),
  getFacilityAdminById
);
router.post(
  "/",
  requirePermission("facility_admin:create"),
  createFacilityAdmin
);
router.patch(
  "/:id",
  requirePermission("facility_admin:update"),
  updateFacilityAdmin
);

export default router;
