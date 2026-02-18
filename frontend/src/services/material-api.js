import { apiClient } from "../libs/axios.js";

export async function getMaterials(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/material-categories?${queryString}` : `/material-categories`;
  return await apiClient(url, {
    method: "GET",
  });
}
