import BaseLayout from "./shared/BaseLayout.jsx";
import FacilityAdminSidebar from "./sidebars/FacilityAdminSidebar.jsx";

/**
 * Facility Admin Layout
 * Layout for Facility Admin role users
 */
function FacilityAdminLayout() {
  return (
    <BaseLayout
      sidebar={FacilityAdminSidebar}
      isDashboardPath={(path) => path === "/facility/admin"}
    />
  );
}

export default FacilityAdminLayout;
