import express from "express";
import {
  getSurveyRequestSummary,
  getSurveyRequestDetails,
  getSurveyRequestMaterialDetails,
  exportSurveyRequestEquipmentPdf,
  exportSurveyRequestMaterialsPdf,
  getProvinceSurveyRequestSummary,
  getAmphoeSurveyRequestSummary,
  getFacilitySurveyRequestSummary,
} from "../controllers/survey-requests.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// GET /api/survey-requests/summary - Get aggregated summary by equipment category
router.get(
  "/summary",
  authenticate,
  requirePermission("survey_requests:view"),
  getSurveyRequestSummary
);

// GET /api/survey-requests/pdf/equipment - Export equipment PDF
router.get(
  "/pdf/equipment",
  authenticate,
  requirePermission("survey_requests:view"),
  exportSurveyRequestEquipmentPdf
);

// GET /api/survey-requests/pdf/materials - Export materials PDF
router.get(
  "/pdf/materials",
  authenticate,
  requirePermission("survey_requests:view"),
  exportSurveyRequestMaterialsPdf
);

// GET /api/survey-requests/details - Get detailed list of assistance requests
router.get(
  "/details",
  authenticate,
  requirePermission("survey_requests:view"),
  getSurveyRequestDetails
);

// GET /api/survey-requests/material-details - Get detailed list of assistance requests for materials
router.get(
  "/material-details",
  authenticate,
  requirePermission("survey_requests:view"),
  getSurveyRequestMaterialDetails
);

// GET /api/survey-requests/province-summary - Get summary by amphoe for province level
router.get(
  "/province-summary",
  authenticate,
  requirePermission("survey_requests:view"),
  getProvinceSurveyRequestSummary
);

// GET /api/survey-requests/amphoe-summary - Get summary by facility for amphoe level
router.get(
  "/amphoe-summary",
  authenticate,
  requirePermission("survey_requests:view"),
  getAmphoeSurveyRequestSummary
);

// GET /api/survey-requests/facility-summary - Get detailed list of patients for facility level
router.get(
  "/facility-summary",
  authenticate,
  requirePermission("survey_requests:view"),
  getFacilitySurveyRequestSummary
);

export default router;
