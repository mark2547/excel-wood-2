import express from "express";
import {
  getEquipmentCategories,
  createEquipmentCategory,
  updateEquipmentCategory,
} from "../controllers/equipment-categories.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// Public routes
router.get("/", getEquipmentCategories);

// Protected routes
router.post(
  "/",
  authenticate,
  requirePermission("equipment_category:create"),
  createEquipmentCategory
);
router.patch(
  "/:id",
  authenticate,
  requirePermission("equipment_category:update"),
  updateEquipmentCategory
);

export default router;
