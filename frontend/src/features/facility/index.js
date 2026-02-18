/**
 * Facility Feature Exports
 *
 * Barrel export for all facility management functionality
 */

// Pages
export { default as FacilityList } from "./pages/FacilityList.jsx";
export { default as FacilityDetail } from "./pages/FacilityDetail.jsx";
export { default as CreateFacility } from "./pages/CreateFacility.jsx";
export { default as EditFacility } from "./pages/EditFacility.jsx";

// Hooks
export { useFacility } from "./hooks/use-facility.js";

// Services
export * from "./services/facility-api.js";
