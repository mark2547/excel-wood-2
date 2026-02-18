import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../../../services/equipment-type-api.js";

export const equipmentTypeKeys = {
  all: ["equipment-type"],
  types: () => [...equipmentTypeKeys.all, "types"],
  type: (id) => [...equipmentTypeKeys.all, "type", id],
};

export function useEquipmentTypes(options = {}) {
  return useQuery({
    queryKey: equipmentTypeKeys.types(),
    queryFn: async () => {
      const response = await api.getEquipmentTypes();
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useEquipmentType(id, options = {}) {
  return useQuery({
    queryKey: equipmentTypeKeys.type(id),
    queryFn: async () => {
      const types = await api.getEquipmentTypes();
      return types.find((t) => t.id === parseInt(id));
    },
    enabled: !!id,
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useCreateEquipmentType(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createEquipmentType,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: equipmentTypeKeys.types() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateEquipmentType(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => api.updateEquipmentType(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: equipmentTypeKeys.types() });
      queryClient.invalidateQueries({ queryKey: equipmentTypeKeys.type(variables.id) });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}
