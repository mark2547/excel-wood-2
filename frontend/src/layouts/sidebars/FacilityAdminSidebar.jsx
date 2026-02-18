import { Users, UserCircle, ClipboardPen, LayoutDashboard  } from "lucide-react";
import BaseSidebar from "./BaseSidebar.jsx";

/**
 * Facility Admin Sidebar
 * Sidebar for Facility Admin role users
 */
const FacilityAdminSidebar = () => {
  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/facility/admin",
    },
    {
      id: "Manage-service-areas",
      label: "จัดการพื้นที่ให้บริการ",
      icon: ClipboardPen,
      href: "/facility/admin/service-areas",
    },
    {
      id: "staff",
      label: "จัดการพนักงาน",
      icon: Users,
      href: "/facility/admin/staff",
    },
  ];

  return (
    <BaseSidebar
      menuItems={menuItems}
      logoText="SNAP Admin"
      dashboardPath="/facility/admin"
      userGreeting="สวัสดี, ผู้ดูแลระบบ"
      userIcon={<UserCircle />}
    />
  );
};

export default FacilityAdminSidebar;
