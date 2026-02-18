import express from "express";
import {
  getAllSurveys,
  getSurveyById,
  createSurvey,
  updateSurvey,
  deleteSurvey,
  getSurveyStats,
} from "../controllers/surveys.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// GET routes are public (no authentication required)
// GET /stats - Get survey statistics (must be before /:id)
router.get("/stats", getSurveyStats);

// GET / - Get all surveys with filtering and pagination
router.get("/", getAllSurveys);

// GET /:id - Get survey by ID
router.get("/:id", getSurveyById);

// Write operations require authentication and permissions
// POST / - Create a new survey
router.post(
  "/",
  authenticate,
  requirePermission("survey:create"),
  createSurvey
);

// PATCH /:id - Update a survey
router.patch(
  "/:id",
  authenticate,
  requirePermission("survey:update"),
  updateSurvey
);

// DELETE /:id - Delete a survey
router.delete(
  "/:id",
  authenticate,
  requirePermission("survey:delete"),
  deleteSurvey
);

export default router;
