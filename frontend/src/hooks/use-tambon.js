/**
 * useTambons Hook
 * TanStack Query wrapper for fetching tambons by amphoe or all tambons
 */
import { useQuery } from "@tanstack/react-query";
import { getTambonsByAmphoe } from "../services/tambon-api.js";

export const tambonKeys = {
  all: ["tambons"],
  lists: () => [...tambonKeys.all, "list"],
  list: (amphoeId) => [...tambonKeys.lists(), amphoeId],
};

/**
 * Fetch tambons by amphoe ID or all tambons if no amphoeId provided
 * @param {number} amphoeId - The amphoe ID to filter tambons (optional)
 * @returns {UseQueryResult}
 *
 * @example
 * // Fetch all tambons
 * const { data: tambonsData, isLoading } = useTambons();
 * const tambons = tambonsData?.data || [];
 *
 * @example
 * // Fetch tambons by amphoe
 * const { data: tambonsData, isLoading } = useTambons(amphoeId);
 * const tambons = tambonsData?.data || [];
 */
export function useTambons(amphoeId) {
  return useQuery({
    queryKey: tambonKeys.list(amphoeId),
    queryFn: async () => {
      const response = await getTambonsByAmphoe(amphoeId);
      return response?.data?.data || response?.data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes - keep in cache memory
    enabled: !!amphoeId, // Only run query when amphoeId is provided
  });
}
