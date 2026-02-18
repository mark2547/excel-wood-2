import express from "express";
import {
  getFacilities,
  getFacilityById,
  getFacilityStats,
  createFacility,
  updateFacility,
} from "../controllers/facilities.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// ทุก route ต้อง authenticate
router.use(authenticate);

// GET /stats - Get facility and equipment statistics
router.get("/stats", requirePermission("facility:view"), getFacilityStats);

// GET / - List all facilities with search and pagination
router.get("/", requirePermission("facility:view"), getFacilities);

// GET /:id - Get facility by ID with equipment
router.get("/:id", requirePermission("facility:view"), getFacilityById);

// POST / - Create new facility
router.post("/", requirePermission("facility:create"), createFacility);

// PATCH /:id - Update facility
router.patch("/:id", requirePermission("facility:update"), updateFacility);

export default router;
