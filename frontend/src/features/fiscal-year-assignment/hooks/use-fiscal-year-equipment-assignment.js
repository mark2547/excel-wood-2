import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../services/fiscal-year-equipment-assignment-api.js";

export const fiscalYearEquipmentAssignmentKeys = {
  all: ["fiscal-year-equipment-assignment"],
  lists: () => [...fiscalYearEquipmentAssignmentKeys.all, "list"],
  list: (filters) => [...fiscalYearEquipmentAssignmentKeys.lists(), filters],
};

export function useFiscalYearEquipmentAssignments(
  filters = {},
  options = {}
) {
  return useQuery({
    queryKey: fiscalYearEquipmentAssignmentKeys.list(filters),
    queryFn: async () => {
      const response = await api.getFiscalYearEquipmentAssignments(filters);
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

export function useCreateFiscalYearEquipmentAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createFiscalYearEquipmentAssignment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fiscalYearEquipmentAssignmentKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateFiscalYearEquipmentAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) =>
      api.updateFiscalYearEquipmentAssignment(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fiscalYearEquipmentAssignmentKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useDeleteFiscalYearEquipmentAssignment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.deleteFiscalYearEquipmentAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: fiscalYearEquipmentAssignmentKeys.lists() });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}
