import { useState, useEffect } from 'react';
import { getPrefixes } from '../../../services/prefix-api';
import { getSexes } from '../../../services/sex-api';
import { usePatientTypes } from "../../../hooks/use-patient-types.js";
import { useDisabilityTypes } from "../../../hooks/use-disability-types.js";

/**
 * Custom hook for fetching and managing lookup data
 * Used for dropdowns in survey forms
 * Location hierarchy (provinces, amphoes, tambons, villages) is now handled locally in components
 */
export function useLookupData() {
    const [data, setData] = useState({
        prefixes: [],
        sexes: [],
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch patient types and disability types using global hooks
    const patientTypesQuery = usePatientTypes();
    const disabilityTypesQuery = useDisabilityTypes();

    // Extract data from query results (handle both direct array and { data: [] } formats)
    const patientTypesData = patientTypesQuery?.data?.data || patientTypesQuery?.data || [];
    const disabilityTypesData = disabilityTypesQuery?.data?.data || disabilityTypesQuery?.data || [];

    // Fetch initial lookup data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [prefixes, sexes] = await Promise.all([
                    getPrefixes(),
                    getSexes(),
                ]);

                // apiClient already returns response.data
                // Backend might return { data: [...] } or [...] directly
                setData(prev => ({
                    ...prev,
                    prefixes: Array.isArray(prefixes) ? prefixes : (prefixes?.data || []),
                    sexes: Array.isArray(sexes) ? sexes : (sexes?.data || []),
                    patientTypes: Array.isArray(patientTypesData) ? patientTypesData : (patientTypesData?.data || []),
                    disabilityTypes: Array.isArray(disabilityTypesData) ? disabilityTypesData : (disabilityTypesData?.data || []),
                }));
            } catch (err) {
                console.error('Error fetching lookup data:', err);
                setError(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [patientTypesData, disabilityTypesData]);

    return {
        ...data,
        loading,
        error,
    };
}

// Re-export global hooks for convenience
export { usePrefixes } from "../../../hooks/use-prefixes.js";
export { useSexes } from "../../../hooks/use-sexes.js";
export { usePatientTypes } from "../../../hooks/use-patient-types.js";
export { useDisabilityTypes } from "../../../hooks/use-disability-types.js";
