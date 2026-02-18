// features/facility/services/facility-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getFacilities(params = {}) {
  const { search = "", amphoe, page = 1, limit = 20 } = params;
  const queryParams = new URLSearchParams();

  if (search) queryParams.append("search", search);
  if (amphoe) queryParams.append("amphoe", amphoe);
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());

  return await apiClient(`/facilities?${queryParams.toString()}`, {
    method: "GET",
  });
}

export async function getFacilityStats() {
  return await apiClient("/facilities/stats", {
    method: "GET",
  });
}

export async function getFacilityById(id) {
  return await apiClient(`/facilities/${id}`, {
    method: "GET",
  });
}

export async function createFacility(facilityData) {
  return await apiClient("/facilities", {
    method: "POST",
    body: facilityData,
  });
}

export async function updateFacility(id, facilityData) {
  return await apiClient(`/facilities/${id}`, {
    method: "PATCH",
    body: facilityData,
  });
}
