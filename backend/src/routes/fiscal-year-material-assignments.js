import express from "express";
import {
  getFiscalYearMaterialAssignments,
  createFiscalYearMaterialAssignment,
  updateFiscalYearMaterialAssignment,
  deleteFiscalYearMaterialAssignment,
} from "../controllers/fiscal-year-material-assignments.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

router.get("/", authenticate, getFiscalYearMaterialAssignments);

router.post(
  "/",
  authenticate,
  requirePermission("fiscal_year_material:create"),
  createFiscalYearMaterialAssignment
);

router.patch(
  "/:id",
  authenticate,
  requirePermission("fiscal_year_material:update"),
  updateFiscalYearMaterialAssignment
);

router.delete(
  "/:id",
  authenticate,
  requirePermission("fiscal_year_material:delete"),
  deleteFiscalYearMaterialAssignment
);

export default router;
