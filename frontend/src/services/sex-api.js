import { apiClient } from "../libs/axios.js";

// Get all sexes
export async function getSexes() {
    return await apiClient("/sexes", { method: "GET" });
}
