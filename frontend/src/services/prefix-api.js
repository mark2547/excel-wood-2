/**
 * Prefix API Service
 * Handles all API calls for prefixes (คำนำหน้าชื่อ: นาย, นาง, นางสาว, เด็กชาย, เด็กหญิง)
 */
import { apiClient } from "../libs/axios.js";

/**
 * Get all prefixes
 * @returns {Promise<Array<{id: number, name: string}>>}
 */
export async function getPrefixes() {
  return await apiClient("/prefixes", {
    method: "GET",
  });
}
