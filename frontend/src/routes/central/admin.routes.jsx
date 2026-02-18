import { Route } from "react-router-dom";
import AuthGuard from "../../auth/guards/AuthGuard.jsx";
import CentralAdminLayout from "../../layouts/CentralAdminLayout.jsx";
import { CentralAdminDashboard } from "../../features/dashboard/index.js";
import {
  FacilityAdminList,
  CreateFacilityAdmin,
  EditFacilityAdmin,
} from "../../features/staff/index.js";
import {
  FacilityList,
  FacilityDetail,
  CreateFacility,
  EditFacility,
} from "../../features/facility/index.js";
import {
  EquipmentCategoryList,
  CreateEquipmentCategory,
  EditEquipmentCategory,
} from "../../features/equipment-category/index.js";
import {
  EquipmentTypeList,
  CreateEquipmentType,
  EditEquipmentType,
} from "../../features/equipment-type/index.js";
import {
  MaterialList,
  CreateMaterial,
  EditMaterial,
} from "../../features/material/index.js";
import {
  EquipmentCategoryAssignment,
  MaterialAssignment,
} from "../../features/fiscal-year-assignment/index.js";
import {
  ProvinceSurveyRequestReport,
  AmphoeSurveyRequestReport,
  FacilitySurveyRequestReport,
} from "../../features/survey-request/index.js";
import {
  EquipmentPurchaseOrder,
  MaterialPurchaseOrder,
} from "../../features/purchase-order/index.js";

/**
 * Central Admin Routes
 * All routes for Central Admin role under /central/admin
 */
export function CentralAdminRoutes() {
  return (
    <Route
      path="/central/admin"
      element={
        <AuthGuard requiredPermissions={["central_admin:dashboard_view"]}>
          <CentralAdminLayout />
        </AuthGuard>
      }
    >
      <Route index element={<CentralAdminDashboard />} />

      {/* Facility Admin Management */}
      <Route
        path="facility-admins"
        element={
          <AuthGuard requiredPermissions={["facility_admin:view"]}>
            <FacilityAdminList />
          </AuthGuard>
        }
      />
      <Route
        path="facility-admins/create"
        element={
          <AuthGuard requiredPermissions={["facility_admin:create"]}>
            <CreateFacilityAdmin />
          </AuthGuard>
        }
      />
      <Route
        path="facility-admins/edit/:id"
        element={
          <AuthGuard requiredPermissions={["facility_admin:update"]}>
            <EditFacilityAdmin />
          </AuthGuard>
        }
      />

      {/* Facility Management */}
      <Route
        path="facilities"
        element={
          <AuthGuard requiredPermissions={["facility:view"]}>
            <FacilityList />
          </AuthGuard>
        }
      />
      <Route
        path="facilities/create"
        element={
          <AuthGuard requiredPermissions={["facility:create"]}>
            <CreateFacility />
          </AuthGuard>
        }
      />
      <Route
        path="facilities/edit/:id"
        element={
          <AuthGuard requiredPermissions={["facility:update"]}>
            <EditFacility />
          </AuthGuard>
        }
      />
      <Route
        path="facilities/:id"
        element={
          <AuthGuard requiredPermissions={["facility:view"]}>
            <FacilityDetail />
          </AuthGuard>
        }
      />

      {/* Equipment Category Management */}
      <Route
        path="equipment-categories"
        element={
          <AuthGuard requiredPermissions={["equipment_category:view"]}>
            <EquipmentCategoryList />
          </AuthGuard>
        }
      />
      <Route
        path="equipment-categories/create"
        element={
          <AuthGuard requiredPermissions={["equipment_category:create"]}>
            <CreateEquipmentCategory />
          </AuthGuard>
        }
      />
      <Route
        path="equipment-categories/edit/:id"
        element={
          <AuthGuard requiredPermissions={["equipment_category:update"]}>
            <EditEquipmentCategory />
          </AuthGuard>
        }
      />

      {/* Equipment Type Management */}
      <Route
        path="equipment-types"
        element={
          <AuthGuard requiredPermissions={["equipment_type:view"]}>
            <EquipmentTypeList />
          </AuthGuard>
        }
      />
      <Route
        path="equipment-types/create"
        element={
          <AuthGuard requiredPermissions={["equipment_type:create"]}>
            <CreateEquipmentType />
          </AuthGuard>
        }
      />
      <Route
        path="equipment-types/edit/:id"
        element={
          <AuthGuard requiredPermissions={["equipment_type:update"]}>
            <EditEquipmentType />
          </AuthGuard>
        }
      />

      {/* Material Management */}
      <Route
        path="materials"
        element={
          <AuthGuard requiredPermissions={["material:view"]}>
            <MaterialList />
          </AuthGuard>
        }
      />
      <Route
        path="materials/create"
        element={
          <AuthGuard requiredPermissions={["material:create"]}>
            <CreateMaterial />
          </AuthGuard>
        }
      />
      <Route
        path="materials/edit/:id"
        element={
          <AuthGuard requiredPermissions={["material:update"]}>
            <EditMaterial />
          </AuthGuard>
        }
      />

      {/* Fiscal Year Management */}
      <Route
        path="fiscal-year/equipment-categories"
        element={
          <AuthGuard
            requiredPermissions={["fiscal_year_equipment_category:view"]}
          >
            <EquipmentCategoryAssignment />
          </AuthGuard>
        }
      />

      <Route
        path="fiscal-year/materials"
        element={
          <AuthGuard requiredPermissions={["fiscal_year_material:view"]}>
            <MaterialAssignment />
          </AuthGuard>
        }
      />

      {/* Survey Request Reports */}
      <Route
        path="reports/survey-requests"
        element={
          <AuthGuard requiredPermissions={["survey_requests:view"]}>
            <ProvinceSurveyRequestReport />
          </AuthGuard>
        }
      />
      <Route
        path="reports/survey-requests/amphoes/:amphoeId"
        element={
          <AuthGuard requiredPermissions={["survey_requests:view"]}>
            <AmphoeSurveyRequestReport />
          </AuthGuard>
        }
      />
      <Route
        path="reports/survey-requests/facilities/:facilityId"
        element={
          <AuthGuard requiredPermissions={["survey_requests:view"]}>
            <FacilitySurveyRequestReport />
          </AuthGuard>
        }
      />

      {/* Purchase Orders */}
      <Route
        path="purchase-orders/equipment"
        element={
          <AuthGuard requiredPermissions={["purchase_order:create"]}>
            <EquipmentPurchaseOrder />
          </AuthGuard>
        }
      />
      <Route
        path="purchase-orders/material"
        element={
          <AuthGuard requiredPermissions={["purchase_order:create"]}>
            <MaterialPurchaseOrder />
          </AuthGuard>
        }
      />
    </Route>
  );
}
