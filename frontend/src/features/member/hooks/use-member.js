import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as memberApi from "../../../services/member-api.js";

export const memberKeys = {
  all: ["members"],
  lists: () => [...memberKeys.all, "list"],
  list: (params = {}) => [...memberKeys.lists(), params],
  details: () => [...memberKeys.all, "detail"],
  detail: (id) => [...memberKeys.details(), id],
  search: () => [...memberKeys.all, "search"],
};

export function useMembers(params = {}) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: () => memberApi.getMembers(params),
    staleTime: 2 * 60 * 1000,
  });
}

export function useMember(id, options = {}) {
  // Only enable query if id is a valid string/number
  const isEnabled = id != null && id !== "" && id !== undefined;

  return useQuery({
    queryKey: memberKeys.detail(id),
    queryFn: () => memberApi.getMemberById(id),
    enabled: isEnabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    ...options,
  });
}

export function useSearchMember(citizenId, options = {}) {
  return useQuery({
    queryKey: [...memberKeys.search(), citizenId],
    queryFn: () => memberApi.searchMemberByCitizenId(citizenId),
    enabled: !!citizenId && citizenId.length === 13,
    staleTime: 5 * 60 * 1000,
    retry: false, // Don't retry for search (e.g., 404 not found)
    ...options,
  });
}

export function useCreateMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: memberApi.createMember,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: memberKeys.lists() });
      queryClient.invalidateQueries({ queryKey: memberKeys.search() });
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => memberApi.updateMember(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: memberKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: memberKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: memberKeys.search() });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useVerifyMember(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => memberApi.verifyMember(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      queryClient.invalidateQueries({ queryKey: memberKeys.search() });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useImportMembers(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => memberApi.importMembers(formData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: memberKeys.lists() });
      queryClient.invalidateQueries({ queryKey: memberKeys.search() });
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useExportMembers(options = {}) {
  return useMutation({
    mutationFn: (params) => memberApi.exportMembers(params),
    onSuccess: (data) => {
      // Create download link
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `members-${Date.now()}.xlsx`); 
      document.body.appendChild(link);
      link.click();
      link.remove();
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

