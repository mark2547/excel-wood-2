import { apiClient, apiMultipart } from "../../../libs/axios.js";

export async function getFacilityAdmins(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/facility-admins?${queryString}`, {
    method: "GET",
  });
}

// ... (keep other functions same)

export async function importFacilityAdmins(formData) {
  console.log("SENDING API REQUEST TO: /facility-admins/upload-excel");
  return await apiMultipart("/facility-admins/upload-excel", {
    method: "POST",
    body: formData,
  });
}

export async function getFacilityAdminById(id) {
  return await apiClient(`/facility-admins/${id}`, {
    method: "GET",
  });
}

export async function createFacilityAdmin(userData) {
  return await apiClient("/facility-admins", {
    method: "POST",
    body: userData,
  });
}

export async function updateFacilityAdmin(id, userData) {
  return await apiClient(`/facility-admins/${id}`, {
    method: "PATCH",
    body: userData,
  });
}

export async function exportFacilityAdmins(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await apiClient(`/facility-admins/export?${queryString}`, {
    method: "GET",
    responseType: "blob",
  });
}



