import { apiClient } from "../libs/axios.js";

export async function getTambonsByAmphoe(amphoeId) {
  const queryParams = new URLSearchParams();
  queryParams.append("amphoeId", amphoeId);

  return await apiClient(`/tambons?${queryParams.toString()}`, {
    method: "GET",
  });
}
