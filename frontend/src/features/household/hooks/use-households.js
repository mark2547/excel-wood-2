import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as householdApi from "../services/household-api.js";
import * as memberApi from "../services/member-api.js";

export const householdKeys = {
  all: ["households"],
  lists: () => [...householdKeys.all, "list"],
  list: (filters = {}) => [...householdKeys.lists(), filters],
  details: () => [...householdKeys.all, "detail"],
  detail: (id) => [...householdKeys.details(), id],
  members: (householdId) => [...householdKeys.all, "members", householdId],
};

export const memberKeys = {
  all: ["members"],
  lists: () => [...memberKeys.all, "list"],
  list: (filters = {}) => [...memberKeys.lists(), filters],
  details: () => [...memberKeys.all, "detail"],
  detail: (id) => [...memberKeys.details(), id],
};

/**
 * Fetch households with optional filters
 * Backend already includes members via Prisma include
 */
export function useHouseholds(filters = {}) {
  return useQuery({
    queryKey: householdKeys.list(filters),
    queryFn: async () => {
      // Backend already includes members via Prisma include clause
      // No need to fetch members separately
      const response = await householdApi.getHouseholds(filters);
      return response || { data: [], pagination: {} };
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Fetch a single household by ID
 */
export function useHousehold(id, options = {}) {
  return useQuery({
    queryKey: householdKeys.detail(id),
    queryFn: () => householdApi.getHouseholdById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

/**
 * Create a new household
 */
export function useCreateHousehold(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => householdApi.createHousehold(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: householdKeys.lists(),
        refetchType: "all",
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

/**
 * Update a household
 */

export function useAddMemberToHousehold(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, householdId }) => 
      memberApi.updateMember(memberId, { householdId }),
    
    onSuccess: (_, variables) => {
      // 1. Refresh the specific household details so the new member appears immediately
      queryClient.invalidateQueries({
        queryKey: householdKeys.detail(variables.householdId),
      });

      // 2. Refresh the search list (so the member data is up to date in search too)
      queryClient.invalidateQueries({
        queryKey: memberKeys.lists(),
      });

      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

export function useUpdateHousehold(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => householdApi.updateHousehold(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: householdKeys.lists(),
        refetchType: "all",
      });
      queryClient.invalidateQueries({
        queryKey: householdKeys.detail(variables.id),
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

/**
 * Delete a household
 */
export function useDeleteHousehold(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => householdApi.deleteHousehold(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: householdKeys.lists(),
        refetchType: "all",
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

/**
 * Create a new member
 */
export function useCreateMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => memberApi.createMember(data),
    onSuccess: (data, variables) => {
      // Invalidate member list queries
      queryClient.invalidateQueries({
        queryKey: memberKeys.lists(),
        refetchType: "all",
      });
      // Invalidate the household's members
      if (variables.householdId) {
        queryClient.invalidateQueries({
          queryKey: householdKeys.members(variables.householdId),
        });
      }
      // Invalidate household detail to update member count
      if (variables.householdId) {
        queryClient.invalidateQueries({
          queryKey: householdKeys.detail(variables.householdId),
        });
      }
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

/**
 * Update a member
 */
export function useUpdateMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => memberApi.updateMember(id, data),
    onSuccess: (data, variables) => {
      // Invalidate member list queries
      queryClient.invalidateQueries({
        queryKey: memberKeys.lists(),
        refetchType: "all",
      });
      // Invalidate specific member detail
      queryClient.invalidateQueries({
        queryKey: memberKeys.detail(variables.id),
      });
      // Invalidate the household's members
      if (data.householdId) {
        queryClient.invalidateQueries({
          queryKey: householdKeys.members(data.householdId),
        });
      }
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

/**
 * Delete a member
 */
export function useDeleteMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => memberApi.deleteMember(id),
    onSuccess: (_, variables) => {
      // Invalidate member list queries
      queryClient.invalidateQueries({
        queryKey: memberKeys.lists(),
        refetchType: "all",
      });
      // Invalidate the household's members
      if (variables.householdId) {
        queryClient.invalidateQueries({
          queryKey: householdKeys.members(variables.householdId),
        });
      }
      // Invalidate household detail to update member count
      if (variables.householdId) {
        queryClient.invalidateQueries({
          queryKey: householdKeys.detail(variables.householdId),
        });
      }
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

