import express from "express";
import {
  getFiscalYearEquipmentAssignments,
  createFiscalYearEquipmentAssignment,
  updateFiscalYearEquipmentAssignment,
  deleteFiscalYearEquipmentAssignment,
} from "../controllers/fiscal-year-equipment-assignments.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

router.get("/", authenticate, getFiscalYearEquipmentAssignments);

router.post(
  "/",
  authenticate,
  requirePermission("fiscal_year_equipment_category:create"),
  createFiscalYearEquipmentAssignment
);

router.patch(
  "/:id",
  authenticate,
  requirePermission("fiscal_year_equipment_category:update"),
  updateFiscalYearEquipmentAssignment
);

router.delete(
  "/:id",
  authenticate,
  requirePermission("fiscal_year_equipment_category:delete"),
  deleteFiscalYearEquipmentAssignment
);

export default router;
