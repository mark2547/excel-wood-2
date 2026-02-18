import { apiClient } from "../libs/axios.js";

// Get all disability types
export async function getDisabilityTypes() {
    return await apiClient("/disability-types", { method: "GET" });
}
