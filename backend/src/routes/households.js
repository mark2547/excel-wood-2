import express from "express";
import {
  getAllHouseholds,
  getRecentHouseholds,
  getHouseholdById,
  createHousehold,
  updateHousehold,
  deleteHousehold,
} from "../controllers/households.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET / - Get all households with filtering and pagination
router.get("/", getAllHouseholds);

// GET /recent - Get recent households (dashboard widget)
router.get("/recent", getRecentHouseholds);

// GET /:id - Get household by ID
router.get("/:id", getHouseholdById);

// Write operations require additional permissions
// POST / - Create a new household
router.post(
  "/",
  requirePermission("household:create"),
  createHousehold
);

// PUT /:id - Update a household
router.put(
  "/:id",
  requirePermission("household:update"),
  updateHousehold
);

// DELETE /:id - Delete a household
router.delete(
  "/:id",
  requirePermission("household:delete"),
  deleteHousehold
);

export default router;
