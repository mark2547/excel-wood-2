import { apiClient } from "../../../libs/axios.js";

export async function getFiscalYearMaterialAssignments(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString
    ? `/fiscal-year-material-assignments?${queryString}`
    : `/fiscal-year-material-assignments`;
  return await apiClient(url, { method: "GET" });
}

export async function createFiscalYearMaterialAssignment(data) {
  return await apiClient("/fiscal-year-material-assignments", {
    method: "POST",
    body: data,
  });
}

export async function updateFiscalYearMaterialAssignment(id, data) {
  return await apiClient(`/fiscal-year-material-assignments/${id}`, {
    method: "PATCH",
    body: data,
  });
}

export async function deleteFiscalYearMaterialAssignment(id) {
  return await apiClient(`/fiscal-year-material-assignments/${id}`, {
    method: "DELETE",
  });
}
