// features/service-area/services/service-area-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getServiceAreas(params = {}) {
  const { facilityId, page = 1, limit = 100 } = params;
  const queryParams = new URLSearchParams();

  if (facilityId) queryParams.append("facilityId", facilityId);
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());

  return await apiClient(`/service-areas?${queryParams.toString()}`, {
    method: "GET",
  });
}

export async function getServiceAreaById(id) {
  return await apiClient(`/service-areas/${id}`, {
    method: "GET",
  });
}

export async function createServiceArea(serviceAreaData) {
  return await apiClient("/service-areas", {
    method: "POST",
    body: serviceAreaData,
  });
}

export async function updateServiceArea(id, serviceAreaData) {
  return await apiClient(`/service-areas/${id}`, {
    method: "PATCH",
    body: serviceAreaData,
  });
}

export async function deleteServiceArea(id) {
  return await apiClient(`/service-areas/${id}`, {
    method: "DELETE",
  });
}
