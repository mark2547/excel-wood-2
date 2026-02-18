import { useQuery } from "@tanstack/react-query";
import { getMembers } from "../../../services/member-api.js";

export const memberKeys = {
  all: ["members"],
  lists: () => [...memberKeys.all, "list"],
  list: (params = {}) => [...memberKeys.lists(), params],
  details: () => [...memberKeys.all, "detail"],
  detail: (id) => [...memberKeys.details(), id],
};

/**
 * Fetch members with optional filters and search
 * @param {Object} params - Query parameters
 * @param {string} params.search - Search term (firstName, lastName, or citizenId)
 * @param {number} params.householdId - Filter by household ID
 * @param {number} params.sexId - Filter by sex ID
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.limit - Items per page
 * @param {Object} options - TanStack Query options
 * @returns {UseQueryResult}
 *
 * @example
 * // Search members by name or citizen ID
 * const { data, isLoading } = useMemberSearch({ search: "สมชาย", page: 1, limit: 20 });
 *
 * @example
 * // Get all members with pagination
 * const { data, isLoading } = useMemberSearch({ page: 1, limit: 50 });
 */
export function useMemberSearch(params = {}, options = {}) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: () => getMembers(params),
    staleTime: 1 * 60 * 1000, // 1 minute
    ...options,
  });
}

/**
 * Fetch a single member by ID
 * @param {string|number} memberId - The member ID to fetch
 * @param {Object} options - TanStack Query options
 * @returns {UseQueryResult}
 */
export function useMember(memberId, options = {}) {
  return useQuery({
    queryKey: memberKeys.detail(memberId),
    queryFn: async () => {
      const { getMemberById } = await import("../../../services/member-api.js");
      return getMemberById(memberId);
    },
    enabled: !!memberId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}
