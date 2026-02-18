import express from "express";
import {
  searchPatients,
  getAllAssistanceRequests,
  createAssistanceRequest,
  getAssistanceRequestByCode,
  updateAssistanceRequest,
  updateAssistanceRequestEquipmentCategory,
  updateAssistanceRequestMaterial,
  deleteAssistanceRequestEquipmentCategory,
  deleteAssistanceRequestMaterial,
  getAssistanceRequestsSummary,
} from "../controllers/assistance-requests.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// Patient search (for authenticated users)
router.get("/patients/search", authenticate, searchPatients);

// Assistance requests
router.get("/", authenticate, requirePermission("assistance_request:view"), getAllAssistanceRequests);
router.get("/search-by-code/:code", authenticate, requirePermission("assistance_request:view"), getAssistanceRequestByCode);
router.post("/", authenticate, requirePermission("assistance_request:create"), createAssistanceRequest);
router.put("/:id", authenticate, requirePermission("assistance_request:create"), updateAssistanceRequest);

// Summary (aggregated data by fiscal year + facility)
router.get("/summary", authenticate, requirePermission("assistance_request:view"), getAssistanceRequestsSummary);

// Equipment Categories junction - update/delete
router.patch("/:id/equipment-categories/:categoryId", authenticate, requirePermission("assistance_request:create"), updateAssistanceRequestEquipmentCategory);
router.delete("/:id/equipment-categories/:categoryId", authenticate, requirePermission("assistance_request:create"), deleteAssistanceRequestEquipmentCategory);

// Materials junction - update/delete
router.patch("/:id/materials/:materialId", authenticate, requirePermission("assistance_request:create"), updateAssistanceRequestMaterial);
router.delete("/:id/materials/:materialId", authenticate, requirePermission("assistance_request:create"), deleteAssistanceRequestMaterial);

export default router;
