import { apiClient } from "../../../libs/axios.js";

export async function getSurveyRequestSummary(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/survey-requests/summary?${queryString}` : `/survey-requests/summary`;
  return await apiClient(url, { method: "GET" });
}

export async function getSurveyRequestDetails(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/survey-requests/details?${queryString}` : `/survey-requests/details`;
  return await apiClient(url, { method: "GET" });
}

export async function getSurveyRequestMaterialDetails(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/survey-requests/material-details?${queryString}` : `/survey-requests/material-details`;
  return await apiClient(url, { method: "GET" });
}

export async function exportSurveyRequestEquipmentPdf(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = `/survey-requests/pdf/equipment?${queryString}`;
  return await apiClient(url, {
    method: "GET",
    responseType: "blob",
  });
}

export async function exportSurveyRequestMaterialsPdf(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = `/survey-requests/pdf/materials?${queryString}`;
  return await apiClient(url, {
    method: "GET",
    responseType: "blob",
  });
}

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
