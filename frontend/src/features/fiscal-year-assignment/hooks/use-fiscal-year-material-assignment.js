import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../services/fiscal-year-material-assignment-api.js";

export const fiscalYearMaterialAssignmentKeys = {
  all: ["fiscal-year-material-assignment"],
  lists: () => [...fiscalYearMaterialAssignmentKeys.all, "list"],
  list: (filters) => [...fiscalYearMaterialAssignmentKeys.lists(), filters],
};

export function useFiscalYearMaterialAssignments(filters = {}, options = {}) {
  return useQuery({
    queryKey: fiscalYearMaterialAssignmentKeys.list(filters),
    queryFn: async () => {
      const response = await api.getFiscalYearMaterialAssignments(filters);
      // Handle paginated response { data, pagination } or direct array
      if (response?.data && response?.pagination) {
        return response;
      }
      return { data: Array.isArray(response) ? response : response?.data || [], pagination: null };
    },
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateFiscalYearMaterialAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createFiscalYearMaterialAssignment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fiscalYearMaterialAssignmentKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateFiscalYearMaterialAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => api.updateFiscalYearMaterialAssignment(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fiscalYearMaterialAssignmentKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useDeleteFiscalYearMaterialAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.deleteFiscalYearMaterialAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: fiscalYearMaterialAssignmentKeys.lists() });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}
