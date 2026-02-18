import { apiClient } from "../libs/axios.js";

// ==========================================
// Survey APIs
// ==========================================

export async function getSurveys(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/surveys${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}

export async function getSurveyById(id) {
    return await apiClient(`/surveys/${id}`, { method: "GET" });
}

export async function getSurveyStats(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/surveys/stats${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}

export async function createSurvey(data) {
    return await apiClient("/surveys", {
        method: "POST",
        data,
    });
}

export async function updateSurvey(id, data) {
    return await apiClient(`/surveys/${id}`, {
        method: "PUT",
        data,
    });
}

export async function deleteSurvey(id) {
    return await apiClient(`/surveys/${id}`, { method: "DELETE" });
}
