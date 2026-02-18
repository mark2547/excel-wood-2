// features/data-management/services/member-api.js
import { apiClient } from "../../../libs/axios.js";

export async function getMembers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/members${queryString ? "?" + queryString : ""}`, {
        method: "GET",
    });
}

export async function getMemberById(id) {
    return await apiClient(`/members/${id}`, { method: "GET" });
}

export async function searchMemberByCitizenId(citizenId) {
    return await apiClient(`/members/search/citizen-id?citizenId=${citizenId}`, {
        method: "GET",
    });
}

export async function createMember(data) {
    return await apiClient("/members", {
        method: "POST",
        data: data,
    });
}

export async function updateMember(id, data) {
    return await apiClient(`/members/${id}`, {
        method: "PATCH",
        data: data,
    });
}

export async function deleteMember(id) {
    return await apiClient(`/members/${id}`, { method: "DELETE" });
}
