/**
 * Staff Feature Exports
 *
 * Barrel export for all staff management functionality
 * (Facility Admin & Facility Staff)
 */

// Pages - Facility Admin
export { default as FacilityAdminList } from "./pages/FacilityAdminList.jsx";
export { default as CreateFacilityAdmin } from "./pages/CreateFacilityAdmin.jsx";
export { default as EditFacilityAdmin } from "./pages/EditFacilityAdmin.jsx";

// Pages - Facility Staff
export { default as FacilityStaffList } from "./pages/FacilityStaffList.jsx";
export { default as CreateFacilityStaff } from "./pages/CreateFacilityStaff.jsx";
export { default as EditFacilityStaff } from "./pages/EditFacilityStaff.jsx";

// Hooks
export {
  useFacilityAdmins,
  useCreateFacilityAdmin,
  useUpdateFacilityAdmin,
} from "./hooks/use-facility-admin.js";
export {
  useFacilityStaffs,
  useFacilityStaff,
  usePositions,
  useCreateFacilityStaff,
  useUpdateFacilityStaff,
} from "./hooks/use-facility-staff.js";

// Services
export * from "./services/facility-admin-api.js";
export * from "./services/facility-staff-api.js";
