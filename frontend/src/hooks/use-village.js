/**
 * useVillages Hook
 * TanStack Query wrapper for fetching villages by tambon
 */
import { useQuery } from "@tanstack/react-query";
import { getVillagesByTambon } from "../services/village-api.js";

export const villageKeys = {
  all: ["villages"],
  lists: () => [...villageKeys.all, "list"],
  list: (params) => [...villageKeys.lists(), params],
};

/**
 * Fetch villages by tambon ID with optional search and pagination
 * @param {Object} params - Query parameters
 * @param {number} params.tambonId - The tambon ID to filter villages
 * @param {string} params.search - Search keyword (optional)
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.limit - Items per page (default: 50)
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: villagesData, isLoading } = useVillages({ tambonId: 1, limit: 100 });
 * const villages = villagesData?.data || [];
 */
export function useVillages(params) {
  return useQuery({
    queryKey: villageKeys.list(params),
    queryFn: async () => {
      const response = await getVillagesByTambon(params);
      return response?.data?.data || response?.data || [];
    },
    enabled: !!params?.tambonId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes - keep in cache memory
  });
}
