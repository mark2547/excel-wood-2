import { useQuery } from "@tanstack/react-query";
import * as api from "../services/survey-request-api.js";

export function useSurveyRequestSummary(params, options = {}) {
  return useQuery({
    queryKey: ["survey-requests", "summary", params],
    queryFn: () => api.getSurveyRequestSummary(params),
    enabled: !!params.fiscalYearId,
    ...options,
  });
}

export function useSurveyRequestDetails(params, options = {}) {
  return useQuery({
    queryKey: ["survey-requests", "details", params],
    queryFn: () => api.getSurveyRequestDetails(params),
    enabled: !!params.fiscalYearId && !!params.equipmentCategoryId,
    ...options,
  });
}

export function useSurveyRequestMaterialDetails(params, options = {}) {
  return useQuery({
    queryKey: ["survey-requests", "material-details", params],
    queryFn: () => api.getSurveyRequestMaterialDetails(params),
    enabled: !!params.fiscalYearId && !!params.materialId,
    ...options,
  });
}
