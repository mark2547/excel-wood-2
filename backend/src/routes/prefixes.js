// routes/prefixes.js
import express from "express";
import { authenticate } from "../middlewares/auth.js";
import { getAllPrefixes } from "../controllers/prefixes.js";

const router = express.Router();

// GET /api/prefixes - Get all prefixes (นาย, นาง, นางสาว, เด็กชาย, เด็กหญิง)
router.use(authenticate);
router.get("/", getAllPrefixes);

export default router;
