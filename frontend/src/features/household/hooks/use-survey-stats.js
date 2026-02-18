/**
 * useSurveyStats Hook
 * Combines dashboard stats and recent households data for dashboard
 */
import { useQuery } from "@tanstack/react-query";
import { useFacilityStaffStatsForCharts } from "../../../hooks/use-dashboard-stats.js";
import { getRecentHouseholds } from "../../../services/household-api.js";

export const surveyStatsKeys = {
  all: ["survey-stats"],
  lists: () => [...surveyStatsKeys.all, "list"],
  list: (filters) => [...surveyStatsKeys.lists(), filters],
};

/**
 * Fetch combined survey statistics data
 * Includes dashboard stats and recent households (max 20)
 * @param {Object} filters - Optional filters (amphoeId, tambonId, limit)
 * @returns {UseQueryResult}
 *
 * @example
 * const { stats, households, loading, error } = useSurveyStats({ amphoeId: 1, limit: 20 });
 */
export function useSurveyStats(filters = {}) {
  // Fetch dashboard stats
  const {
    data: dashboardData,
    isLoading: statsLoading,
    error: statsError,
  } = useFacilityStaffStatsForCharts(filters);

  // Fetch recent households with same filters
  const { data: householdsData, isLoading: householdsLoading } = useQuery({
    queryKey: surveyStatsKeys.list(filters),
    queryFn: () => getRecentHouseholds(filters),
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Extract data from responses
  const stats = dashboardData?.data || dashboardData;
  const households = householdsData?.data || [];

  return {
    stats,
    households,
    loading: statsLoading || householdsLoading,
    error: statsError,
  };
}
