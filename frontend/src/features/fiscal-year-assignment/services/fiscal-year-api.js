import { apiClient } from "../../../libs/axios.js";

export async function getFiscalYears(params) {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/fiscal-years?${queryString}` : `/fiscal-years`;
  return await apiClient(url, { method: "GET" });
}

export async function createFiscalYear(data) {
  return await apiClient("/fiscal-years", {
    method: "POST",
    body: data,
  });
}
