import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "../../../services/equipment-category-api.js";

export const equipmentCategoryKeys = {
  all: ["equipment-category"],
  categories: () => [...equipmentCategoryKeys.all, "categories"],
  category: (id) => [...equipmentCategoryKeys.all, "category", id],
};

// ==========================================
// Categories (EquipmentCategory) - CRUD
// ==========================================

export function useEquipmentCategories(options = {}) {
  return useQuery({
    queryKey: equipmentCategoryKeys.categories(),
    queryFn: async () => {
      const response = await api.getEquipmentCategories();
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useEquipmentCategory(id, options = {}) {
  return useQuery({
    queryKey: equipmentCategoryKeys.category(id),
    queryFn: async () => {
      const categories = await api.getEquipmentCategories();
      return categories.find((c) => c.id === parseInt(id));
    },
    enabled: !!id,
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}

export function useCreateEquipmentCategory(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createEquipmentCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: equipmentCategoryKeys.categories(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateEquipmentCategory(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => api.updateEquipmentCategory(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: equipmentCategoryKeys.categories(),
        refetchType: 'all',
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

// Legacy exports for compatibility
export const useCatalogCategories = useEquipmentCategories;

