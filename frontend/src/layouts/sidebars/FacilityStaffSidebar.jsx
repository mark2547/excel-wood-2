import {
  LayoutDashboard,
  Package,
  UserRound,
  BarChart3,
  User,
  ClipboardList,
  Users,
  Search,
} from "lucide-react";
import BaseSidebar from "./BaseSidebar.jsx";

/**
 * Facility Staff Sidebar
 * Sidebar for Facility Staff role users
 */
const FacilityStaffSidebar = () => {
  const menuItems = [
    {
      id: "dashboard",
      label: "ภาพรวม",
      icon: BarChart3,
      href: "/facility/staff",
    },
    // {
    //   id: "map",
    //   label: "แผนที่",
    //   icon: Map,
    //   href: "/facility/staff/map",
    // },
    // {
    //   id: "households",
    //   label: "ข้อมูลครัวเรือน",
    //   icon: House,
    //   href: "/facility/staff/households",
    // },
    {
      id: "member-manager",
      label: "ตรวจสอบประชากร",
      icon: Search,
      href: "/facility/staff/member-manager",
      activePatterns: ["/facility/staff/member-manager"],
    },
    {
      id: "members",
      label: "รายชื่อประชากร",
      icon: Users,
      href: "/facility/staff/members",
      activePatterns: ["/facility/staff/members", "/facility/staff/members/edit", "/facility/staff/member/create"],
    },
    {
      id: "assistance-request",
      label: "แบบฟอร์มร้องขอครุภัณฑ์/วัสดุ",
      icon: User,
      href: "/facility/staff/assistance-request",
    },

    {
      id: "survey-requests",
      label: "แบบสำรวจ",
      icon: LayoutDashboard,
      href: "/facility/staff/survey-requests",
    },
    {
      id: "equipments",
      label: "ครุภัณฑ์",
      icon: Package,
      href: "/facility/staff/equipments",
    },
    {
      id: "equipment-borrow-report",
      label: "รายงานการยืมครุภัณฑ์",
      icon: ClipboardList,
      href: "/facility/staff/equipment-borrow-report",
    },
  ];

  return (
    <BaseSidebar
      menuItems={menuItems}
      logoText="SNAP Staff"
      dashboardPath="/facility/staff"
      userGreeting="สวัสดี, เจ้าหน้าที่"
      userIcon={<UserRound />}
    />
  );
};

export default FacilityStaffSidebar;
