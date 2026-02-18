import BaseLayout from "./shared/BaseLayout.jsx";
import CentralAdminSidebar from "./sidebars/CentralAdminSidebar.jsx";

/**
 * Central Admin Layout
 * Layout for Central Admin role users
 */
function CentralAdminLayout() {
  return (
    <BaseLayout
      sidebar={CentralAdminSidebar}
      isDashboardPath={(path) => path === "/central/admin"}
    />
  );
}

export default CentralAdminLayout;
