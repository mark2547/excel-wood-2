import { apiClient } from "../../../libs/axios.js";

/**
 * Download PDF blob as file
 * @param {Blob} blob - PDF blob
 * @param {string} filename - Filename for download
 */
export function downloadPdf(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export async function searchPatients(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/assistance-requests/patients/search?${queryString}` : `/patients/search`;
  return await apiClient(url, { method: "GET" });
}

export async function searchByCode(code) {
  return await apiClient(`/assistance-requests/search-by-code/${code}`, { method: "GET" });
}

export async function createAssistanceRequest(data) {
  return await apiClient("/assistance-requests", {
    method: "POST",
    body: data,
  });
}

export async function updateAssistanceRequest(id, data) {
  return await apiClient(`/assistance-requests/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function getAssistanceRequests(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/assistance-requests?${queryString}` : `/assistance-requests`;
  return await apiClient(url, { method: "GET" });
}

export async function getAssistanceRequestById(id) {
  return await apiClient(`/assistance-requests/${id}`, { method: "GET" });
}

export async function deleteAssistanceRequest(id) {
  return await apiClient(`/assistance-requests/${id}`, {
    method: "DELETE",
  });
}

export async function exportAssistanceRequestEquipmentPdf(code) {
  return await apiClient(`/assistance-requests/${code}/pdf/equipment`, {
    method: "GET",
    responseType: "blob",
  });
}

export async function exportAssistanceRequestMaterialsPdf(code) {
  return await apiClient(`/assistance-requests/${code}/pdf/materials`, {
    method: "GET",
    responseType: "blob",
  });
}

export async function getAssistanceRequestSummary(params) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/assistance-requests/summary?${queryString}`, {
    method: "GET",
  });
}

export async function exportAssistanceRequestSummaryEquipmentPdf(params) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/assistance-requests/summary/pdf/equipment?${queryString}`, {
    method: "GET",
    responseType: "blob",
  });
}

export async function exportAssistanceRequestSummaryMaterialsPdf(params) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/assistance-requests/summary/pdf/materials?${queryString}`, {
    method: "GET",
    responseType: "blob",
  });
}
