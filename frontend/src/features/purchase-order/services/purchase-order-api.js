import { apiClient } from "@/libs/axios.js";

// Get purchase order summary (requested + purchase quantities)
// If PO exists, returns PO data; otherwise aggregates from AssistanceRequest
export async function getPurchaseOrderSummary(params) {
  const { fiscalYearId, facilityId, type = "equipment" } = params;
  const queryString = new URLSearchParams();

  if (fiscalYearId) queryString.append("fiscalYearId", fiscalYearId);
  if (facilityId) queryString.append("facilityId", facilityId);
  if (type) queryString.append("type", type);

  const url = `/purchase-orders/summary${queryString.toString() ? "?" + queryString.toString() : ""}`;
  return await apiClient(url, {
    method: "GET",
  });
}

// Search for existing purchase order
export async function searchPurchaseOrder(params) {
  const { fiscalYearId, facilityId, type = "equipment" } = params;
  const queryString = new URLSearchParams();

  if (fiscalYearId) queryString.append("fiscalYearId", fiscalYearId);
  if (facilityId) queryString.append("facilityId", facilityId);
  if (type) queryString.append("type", type);

  const url = `/purchase-orders/search${queryString.toString() ? "?" + queryString.toString() : ""}`;
  return await apiClient(url, {
    method: "GET",
  });
}

// Get purchase order by order number (e.g., "68001")
export async function getPurchaseOrderByOrderNumber(orderNumber) {
  return await apiClient(`/purchase-orders/by-order-number/${orderNumber}`, {
    method: "GET",
  });
}

// Create or update purchase order (upsert)
export async function upsertPurchaseOrder(data) {
  return await apiClient("/purchase-orders", {
    method: "POST",
    body: data,
  });
}
