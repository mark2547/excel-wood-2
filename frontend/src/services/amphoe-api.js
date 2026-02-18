import { apiClient } from "../libs/axios.js";

// Get amphoes (defaults to Sakon Nakhon if no provinceId provided)
export async function getAmphoes(provinceId) {
  const queryParams = new URLSearchParams();
  if (provinceId) {
    queryParams.append("provinceId", provinceId);
  }

  return await apiClient(
    `/amphoes${queryParams.toString() ? "?" + queryParams.toString() : ""}`,
    {
      method: "GET",
    }
  );
}

// Deprecated: Use getAmphoes() instead (defaults to Sakon Nakhon)
export async function getAmphoesByProvince(provinceId) {
  return getAmphoes(provinceId);
}
