// features/equipment/services/equipment-status-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getEquipmentStatuses() {
  return await apiClient("/equipment-statuses", {
    method: "GET",
  });
}

export async function getEquipmentStatusById(id) {
  return await apiClient(`/equipment-statuses/${id}`, {
    method: "GET",
  });
}

export async function createEquipmentStatus(data) {
  return await apiClient("/equipment-statuses", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateEquipmentStatus(id, data) {
  return await apiClient(`/equipment-statuses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteEquipmentStatus(id) {
  return await apiClient(`/equipment-statuses/${id}`, {
    method: "DELETE",
  });
}
