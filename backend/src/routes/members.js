import express from "express";
import {
  getAllMembers,
  getMemberById,
  searchByCitizenId,
  createMemberWithSurvey,
  updateMember,
  verifyMember,
  importMembers,
  exportMembers,
} from "../controllers/member.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";
import excelUpload from "../middlewares/excel-upload.js";

const router = express.Router();

// GET routes are public (no authentication required)
// GET / - Get all members with pagination and search
router.get("/", getAllMembers);

// GET /search/citizen-id - Search member by citizen ID
router.get("/search/citizen-id", searchByCitizenId);

// GET /export - Export members (Protected)
router.get(
  "/export",
  authenticate,
  requirePermission("member:view"),
  exportMembers
);

// GET /:id - Get member by ID
router.get("/:id", getMemberById);

// Write operations require authentication and permissions
// POST /import - Import members from Excel
router.post(
  "/import",
  authenticate,
  requirePermission("member:create"),
  excelUpload.single("file"),
  importMembers
);
// POST / - Create a new member with initial survey
router.post(
  "/",
  authenticate,
  requirePermission("member:create"),
  createMemberWithSurvey
);

// PATCH /:id - Update a member
router.patch(
  "/:id",
  authenticate,
  requirePermission("member:update"),
  updateMember
);

// POST /:id/verify - Verify a member (create/update survey)
router.post(
  "/:id/verify",
  authenticate,
  requirePermission("member:verify"),
  verifyMember
);

export default router;
