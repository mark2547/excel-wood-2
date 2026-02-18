import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../services/assistance-request-api.js";

// Re-export fiscal year hooks
export { useFiscalYearEquipmentAssignments } from "../../fiscal-year-assignment/hooks/use-fiscal-year-equipment-assignment.js";
export { useFiscalYearMaterialAssignments } from "../../fiscal-year-assignment/hooks/use-fiscal-year-material-assignment.js";

export function usePatientSearch(params, options = {}) {
  return useQuery({
    queryKey: ["patients", "search", params],
    queryFn: () => api.searchPatients(params),
    ...options,
  });
}

export function useSearchByCode(code, options = {}) {
  return useQuery({
    queryKey: ["assistance-requests", "code", code],
    queryFn: () => api.searchByCode(code),
    enabled: !!code,
    ...options,
  });
}

export function useAssistanceRequests(params, options = {}) {
  return useQuery({
    queryKey: ["assistance-requests", params],
    queryFn: () => api.getAssistanceRequests(params),
    ...options,
  });
}

export function useAssistanceRequest(id, options = {}) {
  return useQuery({
    queryKey: ["assistance-requests", id],
    queryFn: () => api.getAssistanceRequestById(id),
    enabled: !!id,
    ...options,
  });
}

export function useCreateAssistanceRequest(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createAssistanceRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assistance-requests"] });
    },
    ...options,
  });
}

export function useUpdateAssistanceRequest(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => api.updateAssistanceRequest(id, data),
    onSuccess: () => {
      // Invalidate and refetch all assistance request queries immediately
      queryClient.invalidateQueries({ queryKey: ["assistance-requests"] });
      queryClient.refetchQueries({ queryKey: ["assistance-requests"] });
    },
    ...options,
  });
}

export function useDeleteAssistanceRequest(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.deleteAssistanceRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assistance-requests"] });
    },
    ...options,
  });
}

export function useAssistanceRequestSummary(params, options = {}) {
  return useQuery({
    queryKey: ["assistance-requests", "summary", params],
    queryFn: () => api.getAssistanceRequestSummary(params),
    enabled: !!(params.fiscalYearId && params.facilityId),
    ...options,
  });
}
