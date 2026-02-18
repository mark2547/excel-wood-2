import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as surveyApi from "../../../services/survey-api.js";

export const surveyKeys = {
  all: ["surveys"],
  lists: () => [...surveyKeys.all, "list"],
  list: (params = {}) => [...surveyKeys.lists(), params],
  details: () => [...surveyKeys.all, "detail"],
  detail: (id) => [...surveyKeys.details(), id],
};

/**
 * Fetch surveys with optional filters
 */
export function useSurveys(params = {}) {
  return useQuery({
    queryKey: surveyKeys.list(params),
    queryFn: () => surveyApi.getSurveys(params),
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Fetch a single survey by ID
 */
export function useSurvey(id, options = {}) {
  return useQuery({
    queryKey: surveyKeys.detail(id),
    queryFn: () => surveyApi.getSurveyById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

/**
 * Create a new survey
 */
export function useCreateSurvey(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => surveyApi.createSurvey(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: surveyKeys.lists(),
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}

/**
 * Update an existing survey
 */
export function useUpdateSurvey(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => surveyApi.updateSurvey(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: surveyKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: surveyKeys.detail(variables.id),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

/**
 * Delete a survey
 */
export function useDeleteSurvey(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => surveyApi.deleteSurvey(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: surveyKeys.lists(),
      });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
}
