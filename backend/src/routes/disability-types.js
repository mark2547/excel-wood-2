import express from "express";
import { getDisabilityTypes } from "../controllers/disability-types.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// Authentication required
router.use(authenticate);

// GET / - Get all disability types
router.get("/", getDisabilityTypes);

export default router;
