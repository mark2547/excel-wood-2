// routes/positions.js
import express from "express";
import { authenticate } from "../middlewares/auth.js";
import { getPositions } from "../controllers/positions.js";

const router = express.Router();

router.use(authenticate);
router.get("/", getPositions);

export default router;
