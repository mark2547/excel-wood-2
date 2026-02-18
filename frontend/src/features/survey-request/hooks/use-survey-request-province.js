import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/libs/axios.js";

// Get province survey request summary (by amphoe)
export function useProvinceSurveyRequestSummary(params, options = {}) {
  const queryString = new URLSearchParams();
  if (params.fiscalYearId) queryString.append("fiscalYearId", params.fiscalYearId);
  if (params.reportType) queryString.append("reportType", params.reportType);

  return useQuery({
    queryKey: ["survey-requests", "province-summary", params],
    queryFn: async () => {
      const url = `/survey-requests/province-summary${queryString.toString() ? "?" + queryString.toString() : ""}`;
      return await apiClient(url);
    },
    enabled: !!params.fiscalYearId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// Get amphoe survey request summary (by facility)
export function useAmphoeSurveyRequestSummary(params, options = {}) {
  const queryString = new URLSearchParams();
  if (params.fiscalYearId) queryString.append("fiscalYearId", params.fiscalYearId);
  if (params.amphoeId) queryString.append("amphoeId", params.amphoeId);
  if (params.reportType) queryString.append("reportType", params.reportType);

  return useQuery({
    queryKey: ["survey-requests", "amphoe-summary", params],
    queryFn: async () => {
      const url = `/survey-requests/amphoe-summary${queryString.toString() ? "?" + queryString.toString() : ""}`;
      return await apiClient(url);
    },
    enabled: !!params.fiscalYearId && !!params.amphoeId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// Get facility survey request summary (patient list with equipment/material details)
export function useFacilitySurveyRequestSummary(params, options = {}) {
  const queryString = new URLSearchParams();
  if (params.fiscalYearId) queryString.append("fiscalYearId", params.fiscalYearId);
  if (params.facilityId) queryString.append("facilityId", params.facilityId);
  if (params.reportType) queryString.append("reportType", params.reportType);

  return useQuery({
    queryKey: ["survey-requests", "facility-summary", params],
    queryFn: async () => {
      const url = `/survey-requests/facility-summary${queryString.toString() ? "?" + queryString.toString() : ""}`;
      return await apiClient(url);
    },
    enabled: !!params.fiscalYearId && !!params.facilityId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}
