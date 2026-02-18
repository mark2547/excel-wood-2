// ==========================================
// Dashboard Statistics Service
// Calls backend stats endpoints for efficient data retrieval
// ==========================================

import { apiClient } from "../libs/axios.js";

/**
 * Get facility staff statistics for stat cards (total numbers)
 * Returns overall stats for entire province (no filters)
 */
export async function getFacilityStaffStatsForCards() {
    return await apiClient("/stats/facility-staff/cards", {
        method: "GET",
    });
}

/**
 * Get facility staff statistics for charts (with filters)
 * Returns stats for specific amphoe/tambon
 * @param {Object} filters - Optional filters (amphoeId, tambonId)
 */
export async function getFacilityStaffStatsForCharts(filters = {}) {
    const queryString = new URLSearchParams(filters).toString();
    return await apiClient(`/stats/facility-staff/charts${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}
