// features/service-area/hooks/use-service-area.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getServiceAreas,
  getServiceAreaById,
  createServiceArea,
  updateServiceArea,
  deleteServiceArea,
} from "../services/service-area-api.js";
import Swal from "sweetalert2";

// Query keys
export const serviceAreaKeys = {
  all: ["service-areas"],
  lists: () => [...serviceAreaKeys.all, "list"],
  list: (filters) => [...serviceAreaKeys.lists(), filters],
  details: () => [...serviceAreaKeys.all, "detail"],
  detail: (id) => [...serviceAreaKeys.details(), id],
};

// GET - List service areas
export function useServiceAreas(params = {}) {
  return useQuery({
    queryKey: serviceAreaKeys.list(params),
    queryFn: () => getServiceAreas(params),
    enabled: !!params?.facilityId, // Only run if facilityId is provided
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

// GET - Single service area
export function useServiceArea(id) {
  return useQuery({
    queryKey: serviceAreaKeys.detail(id),
    queryFn: () => getServiceAreaById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// POST - Create service area
export function useCreateServiceArea(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createServiceArea,
    onSuccess: (data) => {
      Swal.fire({ icon: "success", title: "เพิ่มพื้นที่ให้บริการสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      // Invalidate service areas list
      queryClient.invalidateQueries({ queryKey: serviceAreaKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: (err) => {
      // Extract detailed error from response
      const errorData = err.response?.data;
      const errorMessage =
        errorData?.details || // Friendly detailed message (e.g., "ไม่สามารถเพิ่ม หมู่ X XXX ซ้ำได้")
        errorData?.message || // Generic message (e.g., "พื้นที่รับผิดชอบนี้มีอยู่ในระบบแล้ว")
        err.message || // Network/error message
        "ไม่สามารถเพิ่มพื้นที่ให้บริการได้";

      Swal.fire({ icon: "error", title: errorMessage, confirmButtonColor: "#1e3a8a" });
      options.onError?.(err);
    },
  });
}

// PUT - Update service area
export function useUpdateServiceArea(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateServiceArea(id, data),
    onSuccess: (data) => {
      Swal.fire({ icon: "success", title: "แก้ไขพื้นที่ให้บริการสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      // Invalidate service areas list and detail
      queryClient.invalidateQueries({ queryKey: serviceAreaKeys.lists() });
      queryClient.invalidateQueries({ queryKey: serviceAreaKeys.details() });
      options.onSuccess?.(data);
    },
    onError: (err) => {
      // Extract detailed error from response
      const errorData = err.response?.data;
      const errorMessage =
        errorData?.details || // Friendly detailed message (e.g., "ไม่สามารถเปลี่ยนเป็น หมู่ X XXX ซ้ำได้")
        errorData?.message || // Generic message (e.g., "พื้นที่รับผิดชอบนี้มีอยู่ในระบบแล้ว")
        err.message || // Network/error message
        "ไม่สามารถแก้ไขพื้นที่ให้บริการได้";

      Swal.fire({ icon: "error", title: errorMessage, confirmButtonColor: "#1e3a8a" });
      options.onError?.(err);
    },
  });
}

// DELETE - Delete service area
export function useDeleteServiceArea(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteServiceArea,
    onSuccess: (data) => {
      Swal.fire({ icon: "success", title: "ลบพื้นที่ให้บริการสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      // Invalidate service areas list
      queryClient.invalidateQueries({ queryKey: serviceAreaKeys.lists() });
      options.onSuccess?.(data);
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.message || "ไม่สามารถลบพื้นที่ให้บริการได้", confirmButtonColor: "#1e3a8a" });
      options.onError?.(err);
    },
  });
}
