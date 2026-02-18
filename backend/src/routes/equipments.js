import express from "express";
import {
  getEquipments,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  getEquipmentStats,
} from "../controllers/equipments.js";

import upload from "../middlewares/upload-middleware.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

router.get(
  "/stats/dashboard",
  authenticate,
  requirePermission("equipment:view"),
  getEquipmentStats
);
router.get(
  "/",
  authenticate,
  requirePermission("equipment:view"),
  getEquipments
);
router.get(
  "/:id",
  authenticate,
  requirePermission("equipment:view"),
  getEquipmentById
);

// POST: Create
router.post(
  "/",
  authenticate,
  requirePermission("equipment:create"),
  upload.array("images", 10),
  createEquipment
);

// PATCH: Update
router.patch(
  "/:id",
  authenticate,
  requirePermission("equipment:update"),
  upload.array("images", 10),
  updateEquipment
);

export default router;
