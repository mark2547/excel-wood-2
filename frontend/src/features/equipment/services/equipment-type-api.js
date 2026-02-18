// features/equipment/services/equipment-type-api.js
import { apiClient } from "../../../libs/axios.js";

// GET /api/equipment-types - Get all equipment types
export async function getEquipmentTypes() {
  return await apiClient("/equipment-types", {
    method: "GET",
  });
}

// POST /api/equipment-types - Create equipment type (requires auth)
export async function createEquipmentType(data) {
  return await apiClient("/equipment-types", {
    method: "POST",
    body: data,
  });
}

// PATCH /api/equipment-types/:id - Update equipment type (requires auth)
export async function updateEquipmentType(id, data) {
  return await apiClient(`/equipment-types/${id}`, {
    method: "PATCH",
    body: data,
  });
}
