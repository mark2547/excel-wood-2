import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFacilities,
  getFacilityById,
  getFacilityStats,
  createFacility,
  updateFacility,
} from "../services/facility-api";

export const facilityKeys = {
  all: ["facilities"],
  lists: () => [...facilityKeys.all, "list"],
  list: (params = {}) => [...facilityKeys.lists(), params],
  details: () => [...facilityKeys.all, "detail"],
  detail: (id) => [...facilityKeys.details(), id],
  stats: () => [...facilityKeys.all, "stats"],
};

export function useFacilities(params = {}) {
  return useQuery({
    queryKey: facilityKeys.list(params),
    queryFn: () => getFacilities(params),
    staleTime: 2 * 60 * 1000,
  });
}

export function useFacility(id, options = {}) {
  return useQuery({
    queryKey: facilityKeys.detail(id),
    queryFn: () => getFacilityById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useFacilityStats(options = {}) {
  return useQuery({
    queryKey: facilityKeys.stats(),
    queryFn: getFacilityStats,
    refetchInterval: 60 * 1000,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useCreateFacility(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (facilityData) => createFacility(facilityData),
    onSuccess: (data) => {
      // Invalidate all facility queries to ensure proper refetch
      queryClient.invalidateQueries({ queryKey: facilityKeys.all });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateFacility(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateFacility(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: facilityKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: facilityKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: facilityKeys.stats() });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}
