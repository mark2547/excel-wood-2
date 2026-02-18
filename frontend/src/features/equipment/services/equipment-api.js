// features/equipment/services/equipment-api.js
import { apiClient, apiMultipart } from "../../../libs/axios.js";

export async function getEquipments(params) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/equipments?${queryString}`, {
    method: "GET",
  });
}

export async function getEquipmentById(id) {
  return await apiClient(`/equipments/${id}`, {
    method: "GET",
  });
}

export async function getEquipmentStats() {
  return await apiClient(`/equipments/stats/dashboard`, {
    method: "GET",
  });
}

export async function createEquipment(formData) {
  return await apiMultipart("/equipments", {
    method: "POST",
    body: formData,
  });
}

export async function updateEquipment(id, formData) {
  return await apiMultipart(`/equipments/${id}`, {
    method: "PATCH",
    body: formData,
  });
}

export async function deleteEquipment(id) {
  return await apiClient(`/equipments/${id}`, {
    method: "DELETE",
  });
}
