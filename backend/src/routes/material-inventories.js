import express from "express";
import {
  getMaterialInventories,
  getMaterialInventoryById,
  createMaterialInventory,
  updateMaterialInventory,
  deleteMaterialInventory,
  incrementMaterialQuantity,
  decrementMaterialQuantity,
} from "../controllers/material-inventories.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// GET - List material inventories
router.get(
  "/",
  authenticate,
  requirePermission("material-inventory:view"),
  getMaterialInventories
);

// GET - Get by composite key
router.get(
  "/:facilityId/:materialId",
  authenticate,
  requirePermission("material-inventory:view"),
  getMaterialInventoryById
);

// POST - Create inventory record
router.post(
  "/",
  authenticate,
  requirePermission("material:create"),
  createMaterialInventory
);

// PUT - Update existing
router.put(
  "/:facilityId/:materialId",
  authenticate,
  requirePermission("material:update"),
  updateMaterialInventory
);

// DELETE - Remove from inventory
router.delete(
  "/:facilityId/:materialId",
  authenticate,
  requirePermission("material:delete"),
  deleteMaterialInventory
);

// POST - Increment quantity
router.post(
  "/:facilityId/:materialId/increment",
  authenticate,
  requirePermission("material-inventory:increment"),
  incrementMaterialQuantity
);

// POST - Decrement quantity
router.post(
  "/:facilityId/:materialId/decrement",
  authenticate,
  requirePermission("material-inventory:decrement"),
  decrementMaterialQuantity
);

export default router;
