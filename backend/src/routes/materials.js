import express from "express";
import {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
} from "../controllers/materials.js";
import { authenticate, requirePermission } from "../middlewares/auth.js";

const router = express.Router();

// GET - List all materials
router.get(
  "/",
  authenticate,
  requirePermission("material:view"),
  getMaterials
);

// GET - Get by ID
router.get(
  "/:id",
  authenticate,
  requirePermission("material:view"),
  getMaterialById
);

// POST - Create
router.post(
  "/",
  authenticate,
  requirePermission("material:create"),
  createMaterial
);

// PATCH - Update
router.patch(
  "/:id",
  authenticate,
  requirePermission("material:update"),
  updateMaterial
);

export default router;
