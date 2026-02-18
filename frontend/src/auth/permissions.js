/**
 * Centralized Permission Registry
 *
 * Defines all permissions in the system using feature-based groups.
 * These permissions match the backend PERMISSIONS constant.
 *
 * Permission format: resource:action (flat, no scopes)
 * - Scoping (:own/:any) is handled at the backend based on user's role and facility
 *
 * Usage:
 * import { PERMISSION_GROUPS, PERMISSIONS } from './permissions.js';
 *
 * // Feature-based
 * if (user.permissions.includes(PERMISSION_GROUPS.EQUIPMENT.CREATE)) { ... }
 *
 * // Flat access
 * if (user.permissions.includes(PERMISSIONS.EQUIPMENT_CREATE)) { ... }
 */

/**
 * Permission groups organized by feature/domain
 * Each group contains related permissions for that feature
 */
export const PERMISSION_GROUPS = {
  // ==========================================
  // Facility Management
  // ==========================================
  FACILITY: {
    VIEW: 'facility:view',
    CREATE: 'facility:create',
    UPDATE: 'facility:update',
  },

  // ==========================================
  // Facility Admin Management
  // ==========================================
  FACILITY_ADMIN: {
    VIEW: 'facility_admin:view',
    CREATE: 'facility_admin:create',
    UPDATE: 'facility_admin:update',
    DELETE: 'facility_admin:delete',
  },

  // ==========================================
  // Facility Staff Management
  // ==========================================
  FACILITY_STAFF: {
    VIEW: 'facility_staff:view',
    CREATE: 'facility_staff:create',
    UPDATE: 'facility_staff:update',
    DELETE: 'facility_staff:delete',
  },

  // ==========================================
  // Equipment Management
  // ==========================================
  EQUIPMENT: {
    VIEW: 'equipment:view',
    CREATE: 'equipment:create',
    UPDATE: 'equipment:update',
  },

  // ==========================================
  // Equipment Category Management
  // ==========================================
  EQUIPMENT_CATEGORY: {
    VIEW: 'equipment_category:view',
    CREATE: 'equipment_category:create',
    UPDATE: 'equipment_category:update',
  },

  // ==========================================
  // Equipment Type Management
  // ==========================================
  EQUIPMENT_TYPE: {
    VIEW: 'equipment_type:view',
    CREATE: 'equipment_type:create',
    UPDATE: 'equipment_type:update',
  },

  // ==========================================
  // Material Management (Central Admin)
  // ==========================================
  MATERIAL: {
    VIEW: 'material:view',
    CREATE: 'material:create',
    UPDATE: 'material:update',
  },

  // ==========================================
  // Material Inventory Management (Facility Staff)
  // ==========================================
  MATERIAL_INVENTORY: {
    VIEW: 'material_inventory:view',
    INCREMENT: 'material_inventory:increment',
    DECREMENT: 'material_inventory:decrement',
  },

  // ==========================================
  // Assistance Request (คำร้องขอครุภัณฑ์/วัสดุ)
  // ==========================================
  ASSISTANCE_REQUEST: {
    VIEW: 'assistance_request:view',
    CREATE: 'assistance_request:create',
  },

  // ==========================================
  // Fiscal Year Management
  // ==========================================
  FISCAL_YEAR: {
    VIEW: 'fiscal_year:view',
    CREATE: 'fiscal_year:create',
    UPDATE: 'fiscal_year:update',
  },

  // ==========================================
  // Fiscal Year Equipment Category Assignments
  // ==========================================
  FISCAL_YEAR_EQUIPMENT_CATEGORY: {
    VIEW: 'fiscal_year_equipment_category:view',
    CREATE: 'fiscal_year_equipment_category:create',
    UPDATE: 'fiscal_year_equipment_category:update',
    DELETE: 'fiscal_year_equipment_category:delete',
  },

  // ==========================================
  // Fiscal Year Material Assignments
  // ==========================================
  FISCAL_YEAR_MATERIAL: {
    VIEW: 'fiscal_year_material:view',
    CREATE: 'fiscal_year_material:create',
    UPDATE: 'fiscal_year_material:update',
    DELETE: 'fiscal_year_material:delete',
  },

  // ==========================================
  // Service Area Management
  // ==========================================
  SERVICE_AREA: {
    VIEW: 'service_area:view',
    CREATE: 'service_area:create',
    UPDATE: 'service_area:update',
    DELETE: 'service_area:delete',
  },

  // ==========================================
  // Household Management
  // ==========================================
  HOUSEHOLD: {
    VIEW: 'household:view',
    CREATE: 'household:create',
    UPDATE: 'household:update',
  },

  // ==========================================
  // Member Management
  // ==========================================
  MEMBER: {
    VIEW: 'member:view',
    CREATE: 'member:create',
    UPDATE: 'member:update',
    VERIFY: 'member:verify',
  },

  // ==========================================
  // Survey Management
  // ==========================================
  SURVEY: {
    VIEW: 'survey:view',
    CREATE: 'survey:create',
    UPDATE: 'survey:update',
    DELETE: 'survey:delete',
  },

  // ==========================================
  // Survey Requests (สำรวจความต้องการ)
  // ==========================================
  SURVEY_REQUESTS: {
    VIEW: 'survey_requests:view',
    CREATE: 'survey_requests:create',
  },

  // ==========================================
  // Dashboard Access
  // ==========================================
  DASHBOARD: {
    CENTRAL_ADMIN: 'central_admin:dashboard_view',
    FACILITY_ADMIN: 'facility_admin:dashboard_view',
    FACILITY_STAFF: 'facility_staff:dashboard_view',
  },
};

/**
 * Flat permission constants for backward compatibility
 * Provides direct access to all permissions without group nesting
 *
 * Usage: PERMISSIONS.EQUIPMENT_CREATE
 */
export const PERMISSIONS = Object.values(PERMISSION_GROUPS).reduce(
  (acc, group) => ({ ...acc, ...group }),
  {}
);

/**
 * Permission arrays by feature
 * Useful for checking multiple permissions at once
 */
export const FACILITY_PERMISSIONS = Object.values(PERMISSION_GROUPS.FACILITY);
export const FACILITY_ADMIN_PERMISSIONS = Object.values(PERMISSION_GROUPS.FACILITY_ADMIN);
export const FACILITY_STAFF_PERMISSIONS = Object.values(PERMISSION_GROUPS.FACILITY_STAFF);
export const EQUIPMENT_PERMISSIONS = Object.values(PERMISSION_GROUPS.EQUIPMENT);
export const EQUIPMENT_CATEGORY_PERMISSIONS = Object.values(PERMISSION_GROUPS.EQUIPMENT_CATEGORY);
export const EQUIPMENT_TYPE_PERMISSIONS = Object.values(PERMISSION_GROUPS.EQUIPMENT_TYPE);
export const MATERIAL_PERMISSIONS = Object.values(PERMISSION_GROUPS.MATERIAL);
export const MATERIAL_INVENTORY_PERMISSIONS = Object.values(PERMISSION_GROUPS.MATERIAL_INVENTORY);
export const ASSISTANCE_REQUEST_PERMISSIONS = Object.values(PERMISSION_GROUPS.ASSISTANCE_REQUEST);
export const FISCAL_YEAR_PERMISSIONS = Object.values(PERMISSION_GROUPS.FISCAL_YEAR);
export const FISCAL_YEAR_EQUIPMENT_CATEGORY_PERMISSIONS = Object.values(PERMISSION_GROUPS.FISCAL_YEAR_EQUIPMENT_CATEGORY);
export const FISCAL_YEAR_MATERIAL_PERMISSIONS = Object.values(PERMISSION_GROUPS.FISCAL_YEAR_MATERIAL);
export const SERVICE_AREA_PERMISSIONS = Object.values(PERMISSION_GROUPS.SERVICE_AREA);
export const HOUSEHOLD_PERMISSIONS = Object.values(PERMISSION_GROUPS.HOUSEHOLD);
export const MEMBER_PERMISSIONS = Object.values(PERMISSION_GROUPS.MEMBER);
export const SURVEY_PERMISSIONS = Object.values(PERMISSION_GROUPS.SURVEY);
export const SURVEY_REQUESTS_PERMISSIONS = Object.values(PERMISSION_GROUPS.SURVEY_REQUESTS);
export const DASHBOARD_PERMISSIONS = Object.values(PERMISSION_GROUPS.DASHBOARD);

export default PERMISSION_GROUPS;
