import express from "express";
import {
  getEquipmentTypes,
  createEquipmentType,
  updateEquipmentType,
} from "../controllers/equipment-types.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// Public routes
router.get("/", getEquipmentTypes);

// Protected routes
router.post(
  "/",
  authenticate,
  requirePermission("equipment_type:create"),
  createEquipmentType
);
router.patch(
  "/:id",
  authenticate,
  requirePermission("equipment_type:update"),
  updateEquipmentType
);

export default router;
