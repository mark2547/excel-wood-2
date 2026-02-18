// features/household/services/household-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getHouseholds(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/households${queryString ? "?" + queryString : ""}`, {
    method: "GET",
  });
}

export async function getHouseholdById(id) {
  return await apiClient(`/households/${id}`, {
    method: "GET",
  });
}

export async function createHousehold(data) {
  return await apiClient("/households", {
    method: "POST",
    data,
  });
}

export async function updateHousehold(id, data) {
  console.log("Update URL:", `/households/${id}`); // เช็คดูว่า id มีค่าไหม?
  console.log("Update Data:", data);
  return await apiClient(`/households/${id}`, {
    method: "PUT",
    data,
  });
}

export async function deleteHousehold(id) {
  return await apiClient(`/households/${id}`, {
    method: "DELETE",
  });
}
