/**
 * useAmphoes Hook
 * TanStack Query wrapper for fetching amphoes by province
 */
import { useQuery } from "@tanstack/react-query";
import { getAmphoes } from "../services/amphoe-api.js";

export const amphoeKeys = {
  all: ["amphoes"],
  lists: () => [...amphoeKeys.all, "list"],
  list: (provinceId) => [...amphoeKeys.lists(), provinceId],
};

/**
 * Fetch amphoes by province ID
 * Defaults to Sakon Nakhon if no provinceId provided
 * @param {number} provinceId - The province ID to filter amphoes (optional)
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: amphoes = [] } = useAmphoes(provinceId);
 * const { data: amphoes = [] } = useAmphoes(); // Defaults to Sakon Nakhon
 */
export function useAmphoes(provinceId) {
  return useQuery({
    queryKey: amphoeKeys.list(provinceId),
    queryFn: async () => {
      const response = await getAmphoes(provinceId);
      return response?.data?.data || response?.data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes - keep in cache memory
  });
}
