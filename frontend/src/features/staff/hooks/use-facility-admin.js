import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFacilityAdmins,
  getFacilityAdminById,
  createFacilityAdmin,
  updateFacilityAdmin,
  importFacilityAdmins,
  exportFacilityAdmins,
} from "../services/facility-admin-api";

export const facilityAdminKeys = {
  all: ["facility-admins"],
  lists: () => [...facilityAdminKeys.all, "list"],
  list: (params = {}) => [...facilityAdminKeys.lists(), params],
  details: () => [...facilityAdminKeys.all, "detail"],
  detail: (id) => [...facilityAdminKeys.details(), id],
  prefixes: () => ["prefixes"],
};

export function useFacilityAdmins(params = {}) {
  return useQuery({
    queryKey: facilityAdminKeys.list(params),
    queryFn: () => getFacilityAdmins(params),
    staleTime: 1 * 60 * 1000,
  });
}

export function useFacilityAdmin(id, options = {}) {
  return useQuery({
    queryKey: facilityAdminKeys.detail(id),
    queryFn: () => getFacilityAdminById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateFacilityAdmin(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData) => createFacilityAdmin(userData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: facilityAdminKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateFacilityAdmin(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, userData }) => updateFacilityAdmin(id, userData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: facilityAdminKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: facilityAdminKeys.detail(variables.id),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useImportFacilityAdmins(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => importFacilityAdmins(formData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: facilityAdminKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useExportFacilityAdmins(options = {}) {
  return useMutation({
    mutationFn: (params) => exportFacilityAdmins(params),
    onSuccess: (data) => {
        const url = window.URL.createObjectURL(new Blob([data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `facility-admins-${Date.now()}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}


