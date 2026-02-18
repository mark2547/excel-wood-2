import express from "express";
import {
  getFiscalYears,
  createFiscalYear,
} from "../controllers/fiscal-years.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// Public routes (read)
router.get("/", authenticate, getFiscalYears);

// Protected routes
router.post(
  "/",
  authenticate,
  requirePermission("fiscal_year:create"),
  createFiscalYear
);

export default router;
