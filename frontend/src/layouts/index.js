/**
 * Layouts Barrel Export
 *
 * Exports all layout components for easy importing
 *
 * @example
 * import { CentralAdminLayout, FacilityAdminLayout } from './layouts';
 */

// Layouts
export { default as CentralAdminLayout } from "./CentralAdminLayout.jsx";
export { default as FacilityAdminLayout } from "./FacilityAdminLayout.jsx";
export { default as FacilityStaffLayout } from "./FacilityStaffLayout.jsx";

// Sidebars
export { default as CentralAdminSidebar } from "./sidebars/CentralAdminSidebar.jsx";
export { default as FacilityAdminSidebar } from "./sidebars/FacilityAdminSidebar.jsx";
export { default as FacilityStaffSidebar } from "./sidebars/FacilityStaffSidebar.jsx";

// Shared components
export { default as BaseLayout } from "./shared/BaseLayout.jsx";
export { default as BaseSidebar } from "./sidebars/BaseSidebar.jsx";
export { useSidebarContext } from "./shared/SidebarContext.jsx";
