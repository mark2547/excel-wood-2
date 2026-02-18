import { apiClient } from "../libs/axios.js";

export async function login(username, password) {
  return await apiClient("/auth/login", {
    method: "POST",
    body: { username, password },
  });
}

export async function logout() {
  return await apiClient("/auth/logout", {
    method: "POST",
  });
}

export async function getMe() {
  return await apiClient("/auth/me", {
    method: "GET",
    skipErrorToast: true, // Don't show error toast for auth verification
  });
}
