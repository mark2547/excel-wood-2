import BaseLayout from "./shared/BaseLayout.jsx";
import FacilityStaffSidebar from "./sidebars/FacilityStaffSidebar.jsx";

/**
 * Facility Staff Layout
 * Layout for Facility Staff role users
 */
function FacilityStaffLayout() {
  return (
    <BaseLayout
      sidebar={FacilityStaffSidebar}
      isDashboardPath={(path) => path === "/facility/staff/map"}
    />
  );
}

export default FacilityStaffLayout;
