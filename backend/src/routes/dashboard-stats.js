import express from "express";
import {
  getFacilityStaffStatsForCards,
  getFacilityStaffStatsForCharts,
} from "../controllers/dashboard-stats.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Facility Staff Routes
// GET /stats/facility-staff/cards - Get statistics for stat cards (total numbers)
router.get("/facility-staff/cards", getFacilityStaffStatsForCards);

// GET /stats/facility-staff/charts - Get statistics for charts (with filters)
router.get("/facility-staff/charts", getFacilityStaffStatsForCharts);

export default router;
