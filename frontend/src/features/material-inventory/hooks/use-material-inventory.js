import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMaterialInventories,
  getMaterialInventoryById,
  createOrUpdateMaterialInventory,
  updateMaterialInventory,
  deleteMaterialInventory,
  incrementMaterialQuantity,
  decrementMaterialQuantity,
} from "../services/material-inventory-api.js";

export const materialInventoryKeys = {
  all: ["material-inventories"],
  lists: () => [...materialInventoryKeys.all, "list"],
  list: (params = {}) => [...materialInventoryKeys.lists(), params],
  details: () => [...materialInventoryKeys.all, "detail"],
  detail: (facilityId, materialCategoryId) =>
    [...materialInventoryKeys.details(), facilityId, materialCategoryId],
};

export function useMaterialInventories(params = {}) {
  return useQuery({
    queryKey: materialInventoryKeys.list(params),
    queryFn: () => getMaterialInventories(params),
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useMaterialInventory(facilityId, materialCategoryId, options = {}) {
  return useQuery({
    queryKey: materialInventoryKeys.detail(facilityId, materialCategoryId),
    queryFn: () => getMaterialInventoryById(facilityId, materialCategoryId),
    enabled: !!(facilityId && materialCategoryId),
    staleTime: 1 * 60 * 1000,
    ...options,
  });
}

export function useCreateOrUpdateMaterialInventory(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inventoryData) => createOrUpdateMaterialInventory(inventoryData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateMaterialInventory(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ facilityId, materialCategoryId, inventoryData }) =>
      updateMaterialInventory(facilityId, materialCategoryId, inventoryData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.detail(variables.facilityId, variables.materialCategoryId),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useDeleteMaterialInventory(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ facilityId, materialCategoryId }) =>
      deleteMaterialInventory(facilityId, materialCategoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

export function useIncrementMaterialQuantity(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ facilityId, materialCategoryId, amount }) =>
      incrementMaterialQuantity(facilityId, materialCategoryId, amount),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.detail(variables.facilityId, variables.materialCategoryId),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useDecrementMaterialQuantity(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ facilityId, materialCategoryId, amount }) =>
      decrementMaterialQuantity(facilityId, materialCategoryId, amount),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: materialInventoryKeys.detail(variables.facilityId, variables.materialCategoryId),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}
