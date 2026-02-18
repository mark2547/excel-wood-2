import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../services/fiscal-year-api.js";

export const fiscalYearKeys = {
  all: ["fiscal-year"],
  lists: () => [...fiscalYearKeys.all, "list"],
  list: (filters) => [...fiscalYearKeys.lists(), filters],
};

export function useFiscalYears(filters = {}, options = {}) {
  return useQuery({
    queryKey: fiscalYearKeys.list(filters),
    queryFn: async () => {
      const response = await api.getFiscalYears(filters);
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useCreateFiscalYear(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createFiscalYear,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: fiscalYearKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}
