import { apiClient } from '../../../libs/axios.js';

// ==========================================
// Map Household APIs
// ==========================================

/**
 * Get households with location data for map display
 * Uses existing /households endpoint with filtering
 */
export async function getMapHouseholds(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient(`/households${queryString ? '?' + queryString : ''}`, {
        method: 'GET',
    });
}

/**
 * Get provinces for filter dropdown
 */
export async function getProvinces() {
    return await apiClient('/provinces', { method: 'GET' });
}

/**
 * Get amphoes (defaults to Sakon Nakhon province)
 */
export async function getAmphoes() {
    return await apiClient('/amphoes', { method: 'GET' });
}

/**
 * Get amphoes by province for filter dropdown
 */
export async function getAmphoesByProvince(provinceId) {
    return await apiClient(`/amphoes?provinceId=${provinceId}`, { method: 'GET' });
}

/**
 * Get tambons by amphoe for filter dropdown
 */
export async function getTambonsByAmphoe(amphoeId) {
    return await apiClient(`/tambons?amphoeId=${amphoeId}`, { method: 'GET' });
}
