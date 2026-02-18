/**
 * Permission Constants for RBAC System
 *
 * Format: resource:action (FLAT - no scopes)
 * Scoping is handled at the controller level based on user's role and facility
 *
 * Examples:
 * - equipment:create - Can create equipment
 * - equipment:delete - Can delete equipment
 * - facility:create - Can create facilities
 */

export const PERMISSIONS = {
  // ==========================================
  // Facility Management
  // ==========================================
  FACILITY_VIEW: 'facility:view',
  FACILITY_CREATE: 'facility:create',
  FACILITY_UPDATE: 'facility:update',

  // ==========================================
  // Facility Admin Management
  // ==========================================
  FACILITY_ADMIN_VIEW: 'facility_admin:view',
  FACILITY_ADMIN_CREATE: 'facility_admin:create',
  FACILITY_ADMIN_UPDATE: 'facility_admin:update',

  // ==========================================
  // Facility Staff Management
  // ==========================================
  FACILITY_STAFF_VIEW: 'facility_staff:view',
  FACILITY_STAFF_CREATE: 'facility_staff:create',
  FACILITY_STAFF_UPDATE: 'facility_staff:update',

  // ==========================================
  // Equipment Management
  // ==========================================
  EQUIPMENT_VIEW: 'equipment:view',
  EQUIPMENT_CREATE: 'equipment:create',
  EQUIPMENT_UPDATE: 'equipment:update',

  // ==========================================
  // Equipment Category Management
  // ==========================================
  EQUIPMENT_CATEGORY_VIEW: 'equipment_category:view',
  EQUIPMENT_CATEGORY_CREATE: 'equipment_category:create',
  EQUIPMENT_CATEGORY_UPDATE: 'equipment_category:update',

  // ==========================================
  // Equipment Type Management
  // ==========================================
  EQUIPMENT_TYPE_VIEW: 'equipment_type:view',
  EQUIPMENT_TYPE_CREATE: 'equipment_type:create',
  EQUIPMENT_TYPE_UPDATE: 'equipment_type:update',

  // ==========================================
  // Material Management
  // ==========================================
  MATERIAL_VIEW: 'material:view',
  MATERIAL_CREATE: 'material:create',
  MATERIAL_UPDATE: 'material:update',

  // ==========================================
  // Material Inventory Management (Facility Staff)
  // ==========================================
  MATERIAL_INVENTORY_VIEW: 'material_inventory:view',
  MATERIAL_INVENTORY_INCREMENT: 'material_inventory:increment',
  MATERIAL_INVENTORY_DECREMENT: 'material_inventory:decrement',

  // ==========================================
  // Fiscal Year Management
  // ==========================================
  FISCAL_YEAR_VIEW: 'fiscal_year:view',
  FISCAL_YEAR_CREATE: 'fiscal_year:create',
  FISCAL_YEAR_UPDATE: 'fiscal_year:update',

  // ==========================================
  // Fiscal Year Equipment Category Assignment
  // ==========================================
  FISCAL_YEAR_EQUIPMENT_CATEGORY_VIEW: 'fiscal_year_equipment_category:view',
  FISCAL_YEAR_EQUIPMENT_CATEGORY_CREATE: 'fiscal_year_equipment_category:create',
  FISCAL_YEAR_EQUIPMENT_CATEGORY_UPDATE: 'fiscal_year_equipment_category:update',
  FISCAL_YEAR_EQUIPMENT_CATEGORY_DELETE: 'fiscal_year_equipment_category:delete',

  // ==========================================
  // Fiscal Year Material Assignment
  // ==========================================
  FISCAL_YEAR_MATERIAL_VIEW: 'fiscal_year_material:view',
  FISCAL_YEAR_MATERIAL_CREATE: 'fiscal_year_material:create',
  FISCAL_YEAR_MATERIAL_UPDATE: 'fiscal_year_material:update',
  FISCAL_YEAR_MATERIAL_DELETE: 'fiscal_year_material:delete',

  // ==========================================
  // Assistance Request
  // ==========================================
  ASSISTANCE_REQUEST_VIEW: 'assistance_request:view',
  ASSISTANCE_REQUEST_CREATE: 'assistance_request:create',

  // ==========================================
  // Survey Requests
  // ==========================================
  SURVEY_REQUESTS_VIEW: 'survey_requests:view',
  SURVEY_REQUESTS_CREATE: 'survey_requests:create',

  // ==========================================
  // Purchase Orders
  // ==========================================
  PURCHASE_ORDER_VIEW: 'purchase_order:view',
  PURCHASE_ORDER_CREATE: 'purchase_order:create',
  PURCHASE_ORDER_UPDATE: 'purchase_order:update',

  // ==========================================
  // Service Area Management
  // ==========================================
  SERVICE_AREA_VIEW: 'service_area:view',
  SERVICE_AREA_CREATE: 'service_area:create',
  SERVICE_AREA_UPDATE: 'service_area:update',
  SERVICE_AREA_DELETE: 'service_area:delete',

  // ==========================================
  // Household Management
  // ==========================================
  HOUSEHOLD_VIEW: 'household:view',
  HOUSEHOLD_CREATE: 'household:create',
  HOUSEHOLD_UPDATE: 'household:update',

  // ==========================================
  // Member Management
  // ==========================================
  MEMBER_VIEW: 'member:view',
  MEMBER_CREATE: 'member:create',
  MEMBER_UPDATE: 'member:update',
  MEMBER_VERIFY: 'member:verify',

  // ==========================================
  // Survey Management
  // ==========================================
  SURVEY_VIEW: 'survey:view',
  SURVEY_CREATE: 'survey:create',
  SURVEY_UPDATE: 'survey:update',
  SURVEY_DELETE: 'survey:delete',

  // ==========================================
  // System / Dashboard Access
  // ==========================================
  CENTRAL_ADMIN_DASHBOARD_VIEW: 'central_admin:dashboard_view',
  FACILITY_ADMIN_DASHBOARD_VIEW: 'facility_admin:dashboard_view',
  FACILITY_STAFF_DASHBOARD_VIEW: 'facility_staff:dashboard_view',
};

/**
 * Permission Groups for easier management
 */
export const PERMISSION_GROUPS = {
  FACILITY: [
    PERMISSIONS.FACILITY_VIEW,
    PERMISSIONS.FACILITY_CREATE,
    PERMISSIONS.FACILITY_UPDATE,
  ],
  FACILITY_ADMIN: [
    PERMISSIONS.FACILITY_ADMIN_VIEW,
    PERMISSIONS.FACILITY_ADMIN_CREATE,
    PERMISSIONS.FACILITY_ADMIN_UPDATE,
  ],
  FACILITY_STAFF: [
    PERMISSIONS.FACILITY_STAFF_VIEW,
    PERMISSIONS.FACILITY_STAFF_CREATE,
    PERMISSIONS.FACILITY_STAFF_UPDATE,
  ],
  EQUIPMENT: [
    PERMISSIONS.EQUIPMENT_VIEW,
    PERMISSIONS.EQUIPMENT_CREATE,
    PERMISSIONS.EQUIPMENT_UPDATE,
  ],
  EQUIPMENT_CATEGORY: [
    PERMISSIONS.EQUIPMENT_CATEGORY_VIEW,
    PERMISSIONS.EQUIPMENT_CATEGORY_CREATE,
    PERMISSIONS.EQUIPMENT_CATEGORY_UPDATE,
  ],
  EQUIPMENT_TYPE: [
    PERMISSIONS.EQUIPMENT_TYPE_VIEW,
    PERMISSIONS.EQUIPMENT_TYPE_CREATE,
    PERMISSIONS.EQUIPMENT_TYPE_UPDATE,
  ],
  MATERIAL: [
    PERMISSIONS.MATERIAL_VIEW,
    PERMISSIONS.MATERIAL_CREATE,
  ],
  MATERIAL_INVENTORY: [
    PERMISSIONS.MATERIAL_INVENTORY_VIEW,
    PERMISSIONS.MATERIAL_INVENTORY_INCREMENT,
    PERMISSIONS.MATERIAL_INVENTORY_DECREMENT,
  ],
  FISCAL_YEAR: [
    PERMISSIONS.FISCAL_YEAR_VIEW,
    PERMISSIONS.FISCAL_YEAR_CREATE,
    PERMISSIONS.FISCAL_YEAR_UPDATE,
  ],
  FISCAL_YEAR_EQUIPMENT_CATEGORY: [
    PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_VIEW,
    PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_CREATE,
    PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_UPDATE,
    PERMISSIONS.FISCAL_YEAR_EQUIPMENT_CATEGORY_DELETE,
  ],
  FISCAL_YEAR_MATERIAL: [
    PERMISSIONS.FISCAL_YEAR_MATERIAL_VIEW,
    PERMISSIONS.FISCAL_YEAR_MATERIAL_CREATE,
    PERMISSIONS.FISCAL_YEAR_MATERIAL_UPDATE,
    PERMISSIONS.FISCAL_YEAR_MATERIAL_DELETE,
  ],
  SERVICE_AREA: [
    PERMISSIONS.SERVICE_AREA_VIEW,
    PERMISSIONS.SERVICE_AREA_CREATE,
    PERMISSIONS.SERVICE_AREA_UPDATE,
    PERMISSIONS.SERVICE_AREA_DELETE,
  ],
  HOUSEHOLD: [
    PERMISSIONS.HOUSEHOLD_VIEW,
    PERMISSIONS.HOUSEHOLD_CREATE,
    PERMISSIONS.HOUSEHOLD_UPDATE,
  ],
  MEMBER: [
    PERMISSIONS.MEMBER_VIEW,
    PERMISSIONS.MEMBER_CREATE,
    PERMISSIONS.MEMBER_UPDATE,
    PERMISSIONS.MEMBER_VERIFY,
  ],
  SURVEY: [
    PERMISSIONS.SURVEY_VIEW,
    PERMISSIONS.SURVEY_CREATE,
    PERMISSIONS.SURVEY_UPDATE,
    PERMISSIONS.SURVEY_DELETE,
  ],
  ASSISTANCE_REQUEST: [
    PERMISSIONS.ASSISTANCE_REQUEST_VIEW,
    PERMISSIONS.ASSISTANCE_REQUEST_CREATE,
  ],
  SURVEY_REQUESTS: [
    PERMISSIONS.SURVEY_REQUESTS_VIEW,
    PERMISSIONS.SURVEY_REQUESTS_CREATE,
  ],
  PURCHASE_ORDER: [
    PERMISSIONS.PURCHASE_ORDER_VIEW,
    PERMISSIONS.PURCHASE_ORDER_CREATE,
    PERMISSIONS.PURCHASE_ORDER_UPDATE,
  ],
};
