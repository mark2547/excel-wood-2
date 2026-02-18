import { Route } from "react-router-dom";
import AuthGuard from "../../auth/guards/AuthGuard.jsx";
import FacilityStaffLayout from "../../layouts/FacilityStaffLayout.jsx";
import { FacilityStaffDashboard } from "../../features/dashboard/index.js";
import {
  EquipmentList,
  CreateEquipment,
  EditEquipment,
} from "../../features/equipment/index.js";
import {
  MaterialInventoryList,
  CreateMaterialInventory,
  EditMaterialInventory,
} from "../../features/material-inventory/index.js";
import { AssistanceRequestForm } from "../../features/assistance-request/index.js";
import {
  HouseholdList,
  HouseholdDetail,
  HouseholdMap,
  HouseholdFormPage,
  UpdateHouseholdFormPage,
} from "../../features/household/index.js";
import { MemberManager, CreateMember, MemberList } from "../../features/member/index.js";
import EditMember from "../../features/member/pages/EditMember.jsx";
import { SurveyRequestReport } from "../../features/survey-request/index.js";
import { EquipmentBorrowReport } from "../../features/equipment-borrow/index.js";

/**
 * Facility Staff Routes
 * All routes for Facility Staff role under /facility/staff
 */
export function FacilityStaffRoutes() {
  return (
    <Route
      path="/facility/staff"
      element={
        <AuthGuard requiredPermissions={["facility_staff:dashboard_view"]}>
          <FacilityStaffLayout />
        </AuthGuard>
      }
    >
      <Route index element={<FacilityStaffDashboard />} />
      <Route path="households" element={
        <AuthGuard requiredPermissions={["household:view"]}>
          <HouseholdList />
        </AuthGuard>
      } />
      <Route path="map" element={<HouseholdMap />} />
      <Route path="household-form" element={
        <AuthGuard requiredPermissions={["survey:create"]}>
          <HouseholdFormPage />
        </AuthGuard>
      } />
      {/* Update Household (NEW) */}
      <Route path="household/edit/:id" element={
        // Ensure 'household:update' exists in your permissions list, 
        // otherwise fallback to 'survey:create' or 'household:view'
        <AuthGuard requiredPermissions={["household:update"]}> 
          <UpdateHouseholdFormPage />
        </AuthGuard>
      } />
      <Route path="member-manager" element={
        <AuthGuard requiredPermissions={["member:view"]}>
          <MemberManager />
        </AuthGuard>
      } />
      <Route path="members" element={
        <AuthGuard requiredPermissions={["member:view"]}>
          <MemberList />
        </AuthGuard>
      } />
      <Route path="members/edit" element={
        <AuthGuard requiredPermissions={["member:update"]}>
          <EditMember />
        </AuthGuard>
      } />
      <Route path="member/create" element={
        <AuthGuard requiredPermissions={["member:create"]}>
          <CreateMember />
        </AuthGuard>
      } />
      <Route path="household/:id" element={
        <AuthGuard requiredPermissions={["household:view"]}>
          <HouseholdDetail />
        </AuthGuard>
      } />


      {/* Equipment Management */}
      <Route path="equipments" element={
        <AuthGuard requiredPermissions={["equipment:view"]}>
          <EquipmentList />
        </AuthGuard>
      } />
      <Route path="equipments/create" element={
        <AuthGuard requiredPermissions={["equipment:create"]}>
          <CreateEquipment />
        </AuthGuard>
      } />
      <Route path="equipments/edit/:id" element={
        <AuthGuard requiredPermissions={["equipment:update"]}>
          <EditEquipment />
        </AuthGuard>
      } />

      {/* Material Inventory Management */}
      <Route path="materials" element={
        <AuthGuard requiredPermissions={["material_inventory:view"]}>
          <MaterialInventoryList />
        </AuthGuard>
      } />
      <Route path="materials/create" element={
        <AuthGuard requiredPermissions={["material_inventory:create"]}>
          <CreateMaterialInventory />
        </AuthGuard>
      } />
      <Route path="materials/edit/:id" element={
        <AuthGuard requiredPermissions={["material_inventory:update"]}>
          <EditMaterialInventory />
        </AuthGuard>
      } />

      {/* Assistance Request */}
      <Route path="assistance-request" element={
        <AuthGuard requiredPermissions={["assistance_request:create"]}>
          <AssistanceRequestForm />
        </AuthGuard>
      } />
        
      {/* Survey Requests */}
      <Route path="survey-requests" element={
        <AuthGuard requiredPermissions={["survey_requests:view"]}>
          <SurveyRequestReport />
        </AuthGuard>
      } />

      {/* Equipment Borrow Report */}
      <Route path="equipment-borrow-report" element={
        <AuthGuard requiredPermissions={["equipment:view"]}>
          <EquipmentBorrowReport />
        </AuthGuard>
      } />
    </Route>
  );
}
