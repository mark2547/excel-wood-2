// features/material/services/material-inventory-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getMaterialInventories(params) {
  // รองรับ query params เช่น ?search=...&facilityId=...
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/material-inventories?${queryString}`, {
    method: "GET",
  });
}

export async function getMaterialInventoryById(facilityId, materialCategoryId) {
  return await apiClient(`/material-inventories/${facilityId}/${materialCategoryId}`, {
    method: "GET",
  });
}

export async function createOrUpdateMaterialInventory(inventoryData) {
  return await apiClient("/material-inventories", {
    method: "POST",
    body: inventoryData,
  });
}

export async function updateMaterialInventory(facilityId, materialCategoryId, inventoryData) {
  return await apiClient(`/material-inventories/${facilityId}/${materialCategoryId}`, {
    method: "PATCH",
    body: inventoryData,
  });
}

export async function deleteMaterialInventory(facilityId, materialCategoryId) {
  return await apiClient(`/material-inventories/${facilityId}/${materialCategoryId}`, {
    method: "DELETE",
  });
}

export async function incrementMaterialQuantity(facilityId, materialCategoryId, amount) {
  return await apiClient(`/material-inventories/${facilityId}/${materialCategoryId}/increment`, {
    method: "POST",
    body: { amount },
  });
}

export async function decrementMaterialQuantity(facilityId, materialCategoryId, amount) {
  return await apiClient(`/material-inventories/${facilityId}/${materialCategoryId}/decrement`, {
    method: "POST",
    body: { amount },
  });
}
