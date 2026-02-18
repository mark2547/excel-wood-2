import { apiClient } from "../libs/axios.js";

export async function getVillagesByTambon(params = {}) {
  const { tambonId, search = "", page = 1, limit } = params;
  const queryParams = new URLSearchParams();

  queryParams.append("tambonId", tambonId);
  if (search) queryParams.append("search", search);
  if (page) queryParams.append("page", page.toString());
  if (limit) queryParams.append("limit", limit.toString());

  return await apiClient(`/villages?${queryParams.toString()}`, {
    method: "GET",
  });
}
