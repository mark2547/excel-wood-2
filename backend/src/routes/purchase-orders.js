import express from "express";
import {
  getPurchaseOrderSummary,
  searchPurchaseOrder,
  getPurchaseOrderByOrderNumber,
  upsertPurchaseOrder
} from "../controllers/purchase-orders.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/permission.js";

const router = express.Router();

// Get summary (requested + purchase quantities)
// If PO exists, returns PO data; otherwise aggregates from AssistanceRequest
router.get("/summary", authenticate, requirePermission("purchase_order:view"), getPurchaseOrderSummary);

// Search for existing purchase order by fiscal year + facility
router.get("/search", authenticate, requirePermission("purchase_order:view"), searchPurchaseOrder);

// Get purchase order by order number (e.g., "68001")
router.get("/by-order-number/:orderNumber", authenticate, requirePermission("purchase_order:view"), getPurchaseOrderByOrderNumber);

// Create or update purchase order (upsert)
router.post("/", authenticate, requirePermission("purchase_order:create"), upsertPurchaseOrder);

export default router;