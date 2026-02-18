import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
} from "../services/material-api.js";

export const materialKeys = {
  all: ["materials"],
  lists: () => [...materialKeys.all, "list"],
  list: (params = {}) => [...materialKeys.lists(), params],
  details: () => [...materialKeys.all, "detail"],
  detail: (id) => [...materialKeys.details(), id],
};

export function useMaterials(params = {}) {
  return useQuery({
    queryKey: materialKeys.list(params),
    queryFn: () => getMaterials(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useMaterial(id, options = {}) {
  return useQuery({
    queryKey: materialKeys.detail(id),
    queryFn: () => getMaterialById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateMaterial(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (materialData) => createMaterial(materialData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: materialKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateMaterial(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, materialData }) => updateMaterial(id, materialData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: materialKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: materialKeys.detail(variables.id),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}
