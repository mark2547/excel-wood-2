/**
 * useDashboardStats Hook
 * TanStack Query wrapper for fetching dashboard statistics
 */
import { useQuery } from "@tanstack/react-query";
import { getFacilityStaffStatsForCharts, getFacilityStaffStatsForCards } from "../services/dashboard-stats.js";

export const dashboardStatsKeys = {
  all: ["dashboard-stats"],
  lists: () => [...dashboardStatsKeys.all, "list"],
  list: (filters) => [...dashboardStatsKeys.lists(), filters],
  cards: () => [...dashboardStatsKeys.all, "cards"],
};

/**
 * Fetch dashboard statistics for cards and charts (with filters)
 * This is the main hook used by FacilityStaffDashboard
 * @param {Object} filters - Optional filters for stats (amphoeId, tambonId, etc.)
 * @returns {UseQueryResult}
 *
 * @example
 * const { stats, loading, error } = useDashboardStats({ amphoeId: 1 });
 */
export function useDashboardStats(filters = {}) {
  return useQuery({
    queryKey: dashboardStatsKeys.list(filters),
    queryFn: () => getFacilityStaffStatsForCharts(filters),
    staleTime: 1 * 60 * 1000, // 1 minute - filtered stats change frequently
  });
}

/**
 * Fetch facility staff statistics for stat cards (total numbers)
 * Returns overall stats for entire province (no filters)
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: stats, isLoading, error } = useFacilityStaffStatsForCards();
 */
export function useFacilityStaffStatsForCards() {
  return useQuery({
    queryKey: dashboardStatsKeys.cards(),
    queryFn: getFacilityStaffStatsForCards,
    staleTime: 5 * 60 * 1000, // 5 minutes - card stats change less frequently
  });
}

/**
 * Fetch facility staff statistics for charts (with filters)
 * Returns stats for specific amphoe/tambon
 * @param {Object} filters - Optional filters for stats (amphoeId, tambonId, etc.)
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: stats, isLoading, error } = useFacilityStaffStatsForCharts({ amphoeId: 1 });
 */
export function useFacilityStaffStatsForCharts(filters = {}) {
  return useQuery({
    queryKey: dashboardStatsKeys.list(filters),
    queryFn: () => getFacilityStaffStatsForCharts(filters),
    staleTime: 1 * 60 * 1000, // 1 minute - filtered stats change frequently
  });
}
