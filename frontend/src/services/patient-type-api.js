import { apiClient } from "../libs/axios.js";

// Get all patient types
export async function getPatientTypes() {
    return await apiClient("/patient-types", { method: "GET" });
}
