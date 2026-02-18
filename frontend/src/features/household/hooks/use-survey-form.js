import { useState } from 'react';

/**
 * Create a default member object for the survey form
 */
function createDefaultMember(existingMembers = []) {
    const memberId = Date.now() + Math.random();
    return {
        id: memberId,
        tempId: memberId,
        prefixId: '',
        firstName: '',
        lastName: '',
        citizenId: '',
        phone: '',
        birthDate: '',
        sexId: '',
        moo: '',
        alley: '',
        road: '',
        provinceId: '',
        amphoeId: '',
        tambonId: '',
        villageId: '',
        // Survey answers
        patientTypeId: '',
        disabilityTypeId: '',
        congenitalDisease: '',
    };
}

/**
 * Custom hook for managing survey form state
 * Replaces Zustand store with local state management
 */
export function useSurveyForm() {
    const [currentStep, setCurrentStep] = useState(1);
    const [householdData, setHouseholdData] = useState({
        surveyYear: new Date().getFullYear(),
        surveyRound: 1,
        houseNo: '',
        moo: '',
        village: '',
        alley: '',
        road: '',
        zipCode: '',
        provinceId: '',
        amphoeId: '',
        tambonId: '',
        lat: null,
        lng: null,
    });
    const [members, setMembers] = useState([]);
    const [householdId, setHouseholdId] = useState(null);
    const [loading, setLoading] = useState(false);

    const updateHouseholdData = (field, value) => {
        setHouseholdData(prev => ({ ...prev, [field]: value }));
    };

    const addMember = () => {
        setMembers(prev => [...prev, createDefaultMember(prev)]);
    };

    const updateMember = (id, field, value) => {
        setMembers(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
    };

    const deleteMember = (id) => {
        setMembers(prev => prev.filter(m => m.id !== id));
    };

    const nextStep = () => {
        setCurrentStep(prev => Math.min(prev + 1, 3));
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const resetForm = () => {
        setCurrentStep(1);
        setHouseholdData({
            surveyYear: new Date().getFullYear(),
            surveyRound: 1,
            houseNo: '',
            moo: '',
            village: '',
            alley: '',
            road: '',
            zipCode: '',
            provinceId: '',
            amphoeId: '',
            tambonId: '',
            lat: null,
            lng: null,
        });
        setMembers([]);
        setHouseholdId(null);
    };

    return {
        currentStep,
        householdData,
        members,
        householdId,
        loading,
        setCurrentStep,
        setLoading,
        setHouseholdId,
        updateHouseholdData,
        addMember,
        updateMember,
        deleteMember,
        nextStep,
        prevStep,
        resetForm,
    };
}
