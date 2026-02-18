import { Route } from "react-router-dom";
import AuthGuard from "../../auth/guards/AuthGuard.jsx";
import FacilityAdminLayout from "../../layouts/FacilityAdminLayout.jsx";
import FacilityAdminDashboard from "../../features/dashboard/pages/FacilityAdminDashboard.jsx";
import {
  FacilityStaffList,
  CreateFacilityStaff,
  EditFacilityStaff,
} from "../../features/staff/index.js";
import { ServiceAreaManager } from "../../features/service-area/index.js";
import { SurveyRequestReport } from "../../features/survey-request/index.js";

/**
 * Facility Admin Routes
 * All routes for Facility Admin role under /facility/admin
 */
export function FacilityAdminRoutes() {
  return (
    <Route
      path="/facility/admin"
      element={
        <AuthGuard requiredPermissions={["facility_admin:dashboard_view"]}>
          <FacilityAdminLayout />
        </AuthGuard>
      }
    >
      <Route index element={<FacilityAdminDashboard />} />

      {/* Facility Staff Management */}
      <Route path="staff" element={
        <AuthGuard requiredPermissions={["facility_staff:view"]}>
          <FacilityStaffList />
        </AuthGuard>
      } />
      <Route path="staff/create" element={
        <AuthGuard requiredPermissions={["facility_staff:create"]}>
          <CreateFacilityStaff />
        </AuthGuard>
      } />
      <Route path="staff/edit/:id" element={
        <AuthGuard requiredPermissions={["facility_staff:update"]}>
          <EditFacilityStaff />
        </AuthGuard>
      } />

      {/* Service Area Management */}
      <Route path="service-areas" element={
        <AuthGuard requiredPermissions={["service_area:view"]}>
          <ServiceAreaManager />
        </AuthGuard>
      } />

      {/* Survey Requests */}
      <Route path="survey-requests" element={
        <AuthGuard requiredPermissions={["survey_requests:view"]}>
          <SurveyRequestReport />
        </AuthGuard>
      } />
    </Route>
  );
}
