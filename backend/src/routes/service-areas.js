import express from "express";
import {
  getServiceAreas,
  getServiceAreaById,
  createServiceArea,
  updateServiceArea,
  deleteServiceArea,
} from "../controllers/service-areas.js";
import { authenticate, requirePermission } from "../middlewares/auth.js";

const router = express.Router();

// GET /api/service-areas - List all service areas (filtered by facility)
// Allow facility_staff:dashboard_view for facility staff to access dashboard
router.get(
  "/",
  authenticate,
  requirePermission("service_area:view", "facility_staff:dashboard_view"),
  getServiceAreas
);

// GET /api/service-areas/:id - Get single service area
// Allow facility_staff:dashboard_view for facility staff to access dashboard
router.get(
  "/:id",
  authenticate,
  requirePermission("service_area:view", "facility_staff:dashboard_view"),
  getServiceAreaById
);

// POST /api/service-areas - Create new service area
router.post(
  "/",
  authenticate,
  requirePermission("service_area:create"),
  createServiceArea
);

// PATCH /api/service-areas/:id - Update service area
router.patch(
  "/:id",
  authenticate,
  requirePermission("service_area:update"),
  updateServiceArea
);

// DELETE /api/service-areas/:id - Delete service area
router.delete(
  "/:id",
  authenticate,
  requirePermission("service_area:delete"),
  deleteServiceArea
);

export default router;
