import { LayoutDashboard, UserCircle, Hospital, Users, FolderTree, Tags, Package, Calendar, Home, Map, User, Receipt, FileText, ShoppingCart } from "lucide-react";
import BaseSidebar from "./BaseSidebar.jsx";

/**
 * Central Admin Sidebar
 * Sidebar for Central Admin role users
 */
const CentralAdminSidebar = () => {
  const menuItems = [
    {
      id: "dashboard",
      label: "ภาพรวม",
      icon: LayoutDashboard,
      href: "/central/admin",
    },
    {
      id: "facilities",
      label: "รายการ รพ.สต.",
      icon: Hospital,
      href: "/central/admin/facilities",
    },
    {
      id: "facility-admins",
      label: "จัดการแอดมินหน่วยบริการ",
      icon: UserCircle,
      href: "/central/admin/facility-admins",
    },
    {
      id: "equipment-management",
      label: "ระบบจัดการครุภัณฑ์/วัสดุ",
      icon: Package,
      children: [
        {
          id: "equipment-categories",
          label: "หมวดรายการย่อย",
          icon: FolderTree,
          href: "/central/admin/equipment-categories",
        },
        {
          id: "equipment-types",
          label: "หมวดรายการหลัก",
          icon: Tags,
          href: "/central/admin/equipment-types",
        },
        {
          id: "material",
          label: "วัสดุ",
          icon: Package,
          href: "/central/admin/materials",
        },
      ],
    },
    {
      id: "fiscal-year-management",
      label: "จัดการครุภัณฑ์/วัสดุปีงบ",
      icon: Receipt,
      children: [
        {
          id: "fiscal-year-equipment",
          label: "รายการครุภัณฑ์ปีงบ",
          icon: FileText,
          href: "/central/admin/fiscal-year/equipment-categories",
        },
        {
          id: "fiscal-year-material",
          label: "รายการวัสดุปีงบ",
          icon: FileText,
          href: "/central/admin/fiscal-year/materials",
        },
      ],
    },
    {
      id: "report-survey-request",
      label: "รายงานความต้องการครุภัณฑ์/วัสดุ",
      icon: Calendar,
      href: "/central/admin/reports/survey-requests",
    },
    {
      id: "purchase-orders",
      label: "จัดซื้อครุภัณฑ์/วัสดุ",
      icon: ShoppingCart,
      children: [
        {
          id: "purchase-order-equipment",
          label: "จัดซื้อครุภัณฑ์",
          icon: Package,
          href: "/central/admin/purchase-orders/equipment",
        },
        {
          id: "purchase-order-material",
          label: "จัดซื้อวัสดุ",
          icon: Package,
          href: "/central/admin/purchase-orders/material",
        },
      ],
    },
  ];

  return (
    <BaseSidebar
      menuItems={menuItems}
      logoText="SNAP Admin"
      dashboardPath="/central/admin"
      userGreeting="สวัสดี, ผู้ดูแลระบบ"
      userIcon={<Users />}
    />
  );
};

export default CentralAdminSidebar;
