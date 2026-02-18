import express from "express";
import { getAmphoesByProvince } from "../controllers/amphoes.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET / - Get amphoes by provinceId
router.get("/", getAmphoesByProvince);

export default router;
