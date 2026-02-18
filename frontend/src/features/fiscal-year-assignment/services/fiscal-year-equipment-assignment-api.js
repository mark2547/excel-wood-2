import { apiClient } from "../../../libs/axios.js";

export async function getFiscalYearEquipmentAssignments(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString
    ? `/fiscal-year-equipment-assignments?${queryString}`
    : `/fiscal-year-equipment-assignments`;
  return await apiClient(url, { method: "GET" });
}

export async function createFiscalYearEquipmentAssignment(data) {
  return await apiClient("/fiscal-year-equipment-assignments", {
    method: "POST",
    body: data,
  });
}

export async function updateFiscalYearEquipmentAssignment(id, data) {
  return await apiClient(`/fiscal-year-equipment-assignments/${id}`, {
    method: "PATCH",
    body: data,
  });
}

export async function deleteFiscalYearEquipmentAssignment(id) {
  return await apiClient(`/fiscal-year-equipment-assignments/${id}`, {
    method: "DELETE",
  });
}
