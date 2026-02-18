import express from "express";
import { getSexes } from "../controllers/sexes.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// Public access - needed for survey forms
router.use(authenticate);

// GET / - Get all sexes
router.get("/", getSexes);

export default router;
