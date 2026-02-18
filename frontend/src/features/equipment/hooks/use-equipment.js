import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEquipments,
  getEquipmentById,
  getEquipmentStats,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../services/equipment-api";
import { getEquipmentTypes } from "../services/equipment-type-api";

export const equipmentKeys = {
  all: ["equipments"],
  lists: () => [...equipmentKeys.all, "list"],
  list: (params = {}) => [...equipmentKeys.lists(), params],
  details: () => [...equipmentKeys.all, "detail"],
  detail: (id) => [...equipmentKeys.details(), id],
  stats: () => [...equipmentKeys.all, "stats"],
};

export const equipmentTypeKeys = {
  all: ["equipment-types"],
};

export function useEquipmentTypes(options = {}) {
  return useQuery({
    queryKey: equipmentTypeKeys.all,
    queryFn: async () => {
      const response = await getEquipmentTypes();
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useEquipments(params = {}) {
  return useQuery({
    queryKey: equipmentKeys.list(params),
    queryFn: () => getEquipments(params),
    staleTime: 1 * 60 * 1000,
  });
}

export function useEquipment(id, options = {}) {
  return useQuery({
    queryKey: equipmentKeys.detail(id),
    queryFn: () => getEquipmentById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useEquipmentStats(options = {}) {
  return useQuery({
    queryKey: equipmentKeys.stats(),
    queryFn: getEquipmentStats,
    refetchInterval: 30 * 1000,
    staleTime: 30 * 1000,
    ...options,
  });
}

export function useCreateEquipment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => createEquipment(formData),
    onSuccess: (data) => {
      // Invalidate all equipment list queries
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.lists(),
        refetchType: 'all',
      });
      // Also invalidate stats
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.stats(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateEquipment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) => updateEquipment(id, formData),
    onSuccess: (data, variables) => {
      // Invalidate all equipment list queries
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.lists(),
        refetchType: 'all',
      });
      // Invalidate specific equipment detail
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.detail(variables.id),
      });
      // Also invalidate stats
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.stats(),
        refetchType: 'all',
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useDeleteEquipment(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteEquipment(id),
    onSuccess: () => {
      // Invalidate all equipment list queries
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.lists(),
        refetchType: 'all',
      });
      // Also invalidate stats
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.stats(),
        refetchType: 'all',
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}
