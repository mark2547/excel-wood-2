import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getFacilityStaff,
  getFacilityStaffById,
  createFacilityStaff,
  updateFacilityStaff,
  getPositions,
  importFacilityStaff,
  exportFacilityStaff,
} from "../services/facility-staff-api";

export const facilityStaffKeys = {
  all: ["facility-staff"],
  lists: () => [...facilityStaffKeys.all, "list"],
  list: (params = {}) => [...facilityStaffKeys.lists(), params],
  details: () => [...facilityStaffKeys.all, "detail"],
  detail: (id) => [...facilityStaffKeys.details(), id],
  positions: () => ["positions"],
  prefixes: () => ["prefixes"],
};

export function useFacilityStaffs(params = {}, options = {}) {
  return useQuery({
    queryKey: facilityStaffKeys.list(params),
    queryFn: () => getFacilityStaff(params),
    staleTime: 1 * 60 * 1000,
    ...options,
  });
}

export function useFacilityStaff(id, options = {}) {
  return useQuery({
    queryKey: facilityStaffKeys.detail(id),
    queryFn: () => getFacilityStaffById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function usePositions(options = {}) {
  return useQuery({
    queryKey: facilityStaffKeys.positions(),
    queryFn: async () => {
      const response = await getPositions();
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
    ...options,
  });
}


export function useCreateFacilityStaff(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => createFacilityStaff(formData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: facilityStaffKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useUpdateFacilityStaff(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, formData }) => updateFacilityStaff(id, formData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: facilityStaffKeys.lists(),
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: facilityStaffKeys.detail(variables.id),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}

export function useImportFacilityStaff(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => importFacilityStaff(formData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: facilityStaffKeys.lists(),
        refetchType: 'all',
      });
      options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

export function useExportFacilityStaff(options = {}) {
  return useMutation({
    mutationFn: (params) => exportFacilityStaff(params),
    onSuccess: (data) => {
        const url = window.URL.createObjectURL(new Blob([data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `facility-staff-${Date.now()}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        options.onSuccess?.(data);
    },
    onError: options.onError,
  });
}

