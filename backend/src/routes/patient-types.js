import express from "express";
import { getPatientTypes } from "../controllers/patient-types.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// Authentication required
router.use(authenticate);

// GET / - Get all patient types
router.get("/", getPatientTypes);

export default router;
