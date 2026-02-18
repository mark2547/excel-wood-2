// features/member/services/member-api.js
import { apiClient } from "../libs/axios.js";

export async function getMembers(params = {}) {
  const { search = "", page = 1, limit = 20 } = params;
  const queryParams = new URLSearchParams();

  if (search) queryParams.append("search", search);
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());

  return await apiClient(`/members?${queryParams.toString()}`, {
    method: "GET",
  });
}

export async function getMemberById(id) {
  return await apiClient(`/members/${id}`, {
    method: "GET",
  });
}

export async function searchMemberByCitizenId(citizenId) {
  return await apiClient(`/members/search/citizen-id?citizenId=${citizenId}`, {
    method: "GET",
  });
}

export async function createMember(memberData) {
  return await apiClient("/members", {
    method: "POST",
    body: memberData,
  });
}

export async function updateMember(id, memberData) {
  return await apiClient(`/members/${id}`, {
    method: "PATCH",
    body: memberData,
  });
}

export async function verifyMember(id, verifyData) {
  return await apiClient(`/members/${id}/verify`, {
    method: "POST",
    body: verifyData,
  });
}

export async function importMembers(formData) {
  return await apiClient("/members/import", {
    method: "POST",
    body: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function exportMembers(params = {}) {
  const { search = "" } = params;
  const queryParams = new URLSearchParams();

  if (search) queryParams.append("search", search);

  return await apiClient(`/members/export?${queryParams.toString()}`, {
    method: "GET",
    responseType: "blob",
  });
}
