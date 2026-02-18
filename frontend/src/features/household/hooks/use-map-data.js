import { useQuery } from "@tanstack/react-query";
import { getMapHouseholds } from "../services/map-api.js";

export const mapKeys = {
  all: ["household-maps"],
  lists: () => [...mapKeys.all, "list"],
  list: (filters = {}) => [...mapKeys.lists(), filters],
};

/**
 * Fetch households for map display with TanStack Query
 * Caches data for 3 minutes to optimize map rendering performance
 *
 * @param {Object} filters - Filter parameters (amphoeId, tambonId, etc.)
 * @returns {Object} - { households, loading, error }
 *
 * @example
 * const { households, loading, error } = useMapData({ amphoeId: 1 });
 */
export function useMapData(filters = {}) {
  const query = useQuery({
    queryKey: mapKeys.list(filters),
    queryFn: async () => {
      const response = await getMapHouseholds(filters);
      // Normalize response structure
      return response.data?.data || response.data || [];
    },
    staleTime: 3 * 60 * 1000, // 3 minutes - map data changes less frequently
    gcTime: 5 * 60 * 1000, // 5 minutes - keep in cache longer
  });

  // Maintain backward compatibility with existing API
  return {
    households: query.data || [],
    loading: query.isLoading,
    error: query.error,
  };
}
