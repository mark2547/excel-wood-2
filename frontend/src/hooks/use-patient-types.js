/**
 * usePatientTypes Hook
 * TanStack Query wrapper for fetching patient types
 */
import { useQuery } from "@tanstack/react-query";
import { getPatientTypes } from "../services/patient-type-api.js";

/**
 * Fetch all patient types
 * @returns {UseQueryResult}
 *
 * @example
 * const { data: patientTypes, isLoading, error } = usePatientTypes();
 */
export function usePatientTypes() {
  return useQuery({
    queryKey: ["patient-types"],
    queryFn: async () => {
      const response = await getPatientTypes();
      return response?.data || [];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - patient types rarely change
  });
}
