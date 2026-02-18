import { apiClient } from "../libs/axios.js";

// GET /api/equipment-categories - Get all equipment categories (with optional typeId filter)
export async function getEquipmentCategories(params = {}) {
  const queryParams = new URLSearchParams(params).toString();
  const query = queryParams ? `?${queryParams}` : "";
  return await apiClient(`/equipment-categories${query}`);
}

// POST /api/equipment-categories - Create equipment category (requires auth)
export async function createEquipmentCategory(data) {
  return await apiClient("/equipment-categories", {
    method: "POST",
    body: data,
  });
}

// PATCH /api/equipment-categories/:id - Update equipment category (requires auth)
export async function updateEquipmentCategory(id, data) {
  return await apiClient(`/equipment-categories/${id}`, {
    method: "PATCH",
    body: data,
  });
}
