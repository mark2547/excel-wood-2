import express from "express";
import { getTambonsByAmphoe } from "../controllers/tambons.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET / - Get tambons by amphoeId
router.get("/", getTambonsByAmphoe);

export default router;
