/**
 * useSexes Hook
 * TanStack Query wrapper for fetching sexes
 */
import { useQuery } from "@tanstack/react-query";
import { getSexes } from "../services/sex-api.js";

/**
 * Fetch all sexes
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: sexes, isLoading, error } = useSexes();
 */
export function useSexes() {
  return useQuery({
    queryKey: ["sexes"],
    queryFn: async () => {
      const response = await getSexes();
      return response?.data || [];
    },
    staleTime: 30 * 60 * 1000, // 30 minutes - sexes rarely change
  });
}
