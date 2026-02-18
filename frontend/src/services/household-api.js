import { apiClient } from "../libs/axios.js";

// ==========================================
// Household APIs
// ==========================================

export async function getHouseholds(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/households${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}

export async function getRecentHouseholds(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/households/recent${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}

export async function getHouseholdById(id) {
    return await apiClient(`/households/${id}`, { method: "GET" });
}

export async function createHousehold(data) {
    return await apiClient("/households", {
        method: "POST",
        data,
    });
}

export async function updateHousehold(id, data) {
    return await apiClient(`/households/${id}`, {
        method: "PATCH",
        data,
    });
}

export async function deleteHousehold(id) {
    return await apiClient(`/households/${id}`, { method: "DELETE" });
}