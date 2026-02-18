/**
 * Household Feature - Consolidated Index
 *
 * Exports all pages, hooks, components, and services for household management
 */

// ==================== Pages ====================
export { default as HouseholdList } from './pages/HouseholdList';
export { default as HouseholdDetail } from './pages/HouseholdDetail';
export { default as HouseholdMap } from './pages/HouseholdMap';
export { default as SurveyForm } from './pages/SurveyForm';
export { default as HouseholdFormPage } from './pages/HouseholdFormPage';
export { default as UpdateHouseholdFormPage } from './pages/UpdateHouseholdFormPage';

// ==================== Hooks ====================
export { useHouseholds, useHousehold, useCreateHousehold, useUpdateHousehold, useDeleteHousehold, useCreateMember, useUpdateMember, useDeleteMember, householdKeys, memberKeys } from './hooks/use-households';
export { useMapData, mapKeys } from './hooks/use-map-data';
export { useSurveyForm } from './hooks/use-survey-form';
export { useSurveyStats } from './hooks/use-survey-stats';
export { useLookupData } from './hooks/use-survey-lookup-data';
export {
  useSurveys,
  useSurvey,
  useCreateSurvey,
  useUpdateSurvey,
  useDeleteSurvey,
  surveyKeys,
} from './hooks/use-surveys';

// ==================== Components ====================
export { default as MapLegend } from './components/MapLegend';

// ==================== Services ====================
export * from './services/household-api';
export * from './services/member-api';
export * from './services/map-api';
