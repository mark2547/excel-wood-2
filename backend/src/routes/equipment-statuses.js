import express from "express";
import { getEquipmentStatuses } from "../controllers/equipment-statuses.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  requirePermission("equipment:view"),
  getEquipmentStatuses
);

export default router;
