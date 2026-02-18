import express from "express";
import { getVillagesByTambon } from "../controllers/villages.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET / - Get villages by tambonId with pagination and search
router.get("/", getVillagesByTambon);

export default router;
