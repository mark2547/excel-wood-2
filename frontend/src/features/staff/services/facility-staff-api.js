import { apiClient, apiMultipart } from "../../../libs/axios.js";

export async function getFacilityStaff(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/facility-staff?${queryString}`, {
    method: "GET",
  });
}

export async function getFacilityStaffById(id) {
  return await apiClient(`/facility-staff/${id}`, {
    method: "GET",
  });
}

export async function createFacilityStaff(userData) {
  return await apiClient("/facility-staff", {
    method: "POST",
    body: userData,
  });
}

export async function updateFacilityStaff(id, userData) {
  return await apiClient(`/facility-staff/${id}`, {
    method: "PATCH",
    body: userData,
  });
}

export async function getPositions() {
  return await apiClient("/positions", {
    method: "GET",
  });
}

export async function importFacilityStaff(formData) {
  return await apiMultipart("/facility-staff/upload-excel", {
    method: "POST",
    body: formData,
  });
}

export async function exportFacilityStaff(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/facility-staff/export?${queryString}`, {
    method: "GET",
    responseType: "blob",
  });
}
