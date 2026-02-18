import { useQuery } from "@tanstack/react-query";
import { getEquipmentStatuses } from "../services/equipment-status-api";

export const equipmentStatusKeys = {
  all: ["equipment-statuses"],
};

export function useEquipmentStatuses(options = {}) {
  return useQuery({
    queryKey: equipmentStatusKeys.all,
    queryFn: async () => {
      const response = await getEquipmentStatuses();
      return Array.isArray(response) ? response : response?.data || [];
    },
    staleTime: 60 * 60 * 1000, // 1 hour - statuses rarely change
    ...options,
  });
}
