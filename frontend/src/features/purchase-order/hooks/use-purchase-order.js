import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPurchaseOrderSummary,
  searchPurchaseOrder,
  getPurchaseOrderByOrderNumber,
  upsertPurchaseOrder
} from "../services/purchase-order-api.js";

export const purchaseOrderKeys = {
  all: ["purchase-orders"],
  summaries: () => [...purchaseOrderKeys.all, "summary"],
  summary: (params = {}) => [...purchaseOrderKeys.summaries(), params],
  searches: () => [...purchaseOrderKeys.all, "search"],
  search: (params = {}) => [...purchaseOrderKeys.searches(), params],
  orderByNumber: (orderNumber) => [...purchaseOrderKeys.all, "by-order-number", orderNumber],
};

// Get purchase order summary (requested + purchase quantities)
export function usePurchaseOrderSummary(params, options = {}) {
  return useQuery({
    queryKey: purchaseOrderKeys.summary(params),
    queryFn: () => getPurchaseOrderSummary(params),
    enabled: !!params.fiscalYearId && !!params.facilityId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// Search for existing purchase order by fiscal year + facility
export function useSearchPurchaseOrder(params, options = {}) {
  return useQuery({
    queryKey: purchaseOrderKeys.search(params),
    queryFn: () => searchPurchaseOrder(params),
    enabled: !!params.fiscalYearId && !!params.facilityId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// Get purchase order by order number (e.g., "68001")
export function useGetPurchaseOrderByOrderNumber(orderNumber, options = {}) {
  return useQuery({
    queryKey: purchaseOrderKeys.orderByNumber(orderNumber),
    queryFn: () => getPurchaseOrderByOrderNumber(orderNumber),
    enabled: !!orderNumber,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// Upsert purchase order (create or update)
export function useUpsertPurchaseOrder(options = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => upsertPurchaseOrder(data),
    onSuccess: (data, variables) => {
      // Invalidate summary queries
      queryClient.invalidateQueries({
        queryKey: purchaseOrderKeys.summaries(),
      });
      options.onSuccess?.(data, variables);
    },
    onError: options.onError,
  });
}
