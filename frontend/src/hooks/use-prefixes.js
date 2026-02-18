/**
 * usePrefixes Hook
 * TanStack Query wrapper for fetching prefixes
 */
import { useQuery } from "@tanstack/react-query";
import { getPrefixes } from "../services/prefix-api.js";

/**
 * Fetch all prefixes
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: prefixes, isLoading, error } = usePrefixes();
 */
export function usePrefixes() {
  return useQuery({
    queryKey: ["prefixes"],
    queryFn: async () => {
      const response = await getPrefixes();
      return response?.data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - prefixes rarely change
  });
}
