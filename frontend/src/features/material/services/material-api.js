// features/material/services/material-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getMaterials(params) {
  // รองรับ query params เช่น ?search=...
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/materials?${queryString}` : `/materials`;
  return await apiClient(url, {
    method: "GET",
  });
}

export async function getMaterialById(id) {
  return await apiClient(`/materials/${id}`, {
    method: "GET",
  });
}

export async function createMaterial(materialData) {
  return await apiClient("/materials", {
    method: "POST",
    body: materialData,
  });
}

export async function updateMaterial(id, materialData) {
  return await apiClient(`/materials/${id}`, {
    method: "PATCH",
    body: materialData,
  });
}
