/**
 * useDisabilityTypes Hook
 * TanStack Query wrapper for fetching disability types
 */
import { useQuery } from "@tanstack/react-query";
import { getDisabilityTypes } from "../services/disability-type-api.js";

/**
 * Fetch all disability types
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: disabilityTypes, isLoading, error } = useDisabilityTypes();
 */
export function useDisabilityTypes() {
  return useQuery({
    queryKey: ["disability-types"],
    queryFn: async () => {
      const response = await getDisabilityTypes();
      return response?.data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - disability types rarely change
  });
}
