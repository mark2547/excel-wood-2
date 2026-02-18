import { LogOut, ChevronLeft, ChevronRight, Users, ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { usePermission } from "../../auth/hooks/use-permission.js";
import { logout as logoutAPI } from "../../services/auth-api.js";
import useAuthStore from "../../stores/auth-store.js";
import { useState, useEffect } from "react";

/**
 * Base Sidebar Component
 *
 * Shared sidebar UI and logic for all role-specific sidebars.
 * Eliminates code duplication across sidebars.
 *
 * Props:
 * - menuItems: array - Menu items configuration
 * - logoText: string - Logo text (e.g., "SNAP Admin", "SNAP Staff")
 * - dashboardPath: string - Dashboard path for exact matching
 * - userGreeting: string - Greeting text (e.g., "สวัสดี, ผู้ดูแลระบบ")
 * - userIcon: component - Icon component for user avatar
 *
 * @example
 * <BaseSidebar
 *   menuItems={[
 *     { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/central/admin" },
 *   ]}
 *   logoText="SNAP Admin"
 *   dashboardPath="/central/admin"
 *   userGreeting="สวัสดี, ผู้ดูแลระบบ"
 *   userIcon={<Users />}
 * />
 */
function BaseSidebar({ menuItems, logoText, dashboardPath, userGreeting, userIcon }) {
  const [expanded, setExpanded] = useState(true);
  const [openMenus, setOpenMenus] = useState({}); // Track which submenus are open
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutFromStore = useAuthStore((state) => state.logout);
  const { data: authData } = usePermission();
  const user = authData?.user;

  // Toggle submenu open/closed
  const toggleMenu = (menuId) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  // Check if any child route is active
  const isChildActive = (item) => {
    if (!item.children) return false;
    return item.children.some((child) => isActive(child.href));
  };

  // Auto-open submenu if any child is active
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children && isChildActive(item)) {
        setOpenMenus((prev) => ({ ...prev, [item.id]: true }));
      }
    });
  }, [location.pathname, menuItems]);

  const handleLogout = async () => {
    try {
      await logoutAPI();

      // Clear TanStack Query cache
      queryClient.clear();

      // Clear Zustand auth store
      logoutFromStore();

      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isActive = (href, item) => {
    // Check if item has activePatterns
    if (item?.activePatterns) {
      return item.activePatterns.some((pattern) =>
        location.pathname === pattern || location.pathname.startsWith(pattern + "/")
      );
    }
    // Exact match for dashboard
    if (href === dashboardPath) {
      return location.pathname === href;
    }
    // For other routes, also match sub-routes
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Sidebar Container - Collapsible */}
      {/* ใช้สีน้ำเงินเข้ม (Deep Royal Blue) ให้เข้า Theme ราชการ */}
      <aside
        className={`
          h-screen bg-[#172554] shadow-2xl border-r border-[#1e3a8a]
          transition-all duration-300 ease-in-out
          ${expanded ? "w-[280px]" : "w-20"}
          flex flex-col font-sans shrink-0
        `}
      >
        {/* Header/Logo */}
        <div className={`h-16 flex items-center px-4 bg-[#172554] border-b-2 border-[#eab308] ${expanded ? "justify-between" : "justify-center"}`}>
          <Link
            to={dashboardPath}
            className={`text-white text-lg font-bold hover:no-underline transition-colors tracking-wide flex items-center gap-2 overflow-hidden ${expanded ? "w-40 opacity-100" : "w-0 opacity-0"}`}
          >
            <span className="text-[#eab308] whitespace-nowrap">{logoText}</span>
          </Link>
          <button
            onClick={() => setExpanded((curr) => !curr)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all shrink-0"
            aria-label={expanded ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            {expanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        {/* User Profile */}
        <div className={`flex items-center p-4 border-b border-[#1e3a8a] bg-[#1e3a8a]/30 ${expanded ? "justify-start" : "justify-center"}`}>
          <div className="shrink-0">
            <div className="w-12 h-12 rounded-full bg-slate-200 border-2 border-[#eab308] flex items-center justify-center shadow-md">
              <div className="text-[#1e3a8a] text-2xl">
                {userIcon || <Users />}
              </div>
            </div>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${expanded ? "w-48 ml-4 opacity-100" : "w-0 opacity-0"}`}>
            <p className="text-slate-300 text-xs font-medium mb-0.5 truncate">
              {user?.facility?.name || userGreeting}
            </p>
            <h2 className="text-white text-sm font-bold truncate">
              {user?.prefix?.name}{user?.fname} {user?.lname}
            </h2>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-6 px-3 overflow-y-auto custom-scrollbar">
          <ul className="list-none p-0 m-0 space-y-2 min-w-0 overflow-hidden">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const hasChildren = item.children && item.children.length > 0;
              const active = hasChildren ? isChildActive(item) : isActive(item.href, item);
              const isOpen = openMenus[item.id] || false;

              return (
                <li key={item.id} className="relative min-w-0 overflow-hidden">
                  {hasChildren ? (
                    // Parent menu item with children
                    <>
                      <button
                        onClick={() => toggleMenu(item.id)}
                        className={`
                          w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
                          ${
                            active
                              ? "bg-[#eab308] text-[#1e3a8a] shadow-lg font-bold"
                              : "text-slate-300 hover:bg-white/10 hover:text-white"
                          }
                        `}
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <Icon
                            className={`text-xl shrink-0 ${
                              active
                                ? "text-[#1e3a8a]"
                                : "text-slate-400 group-hover:text-white"
                            }`}
                          />
                          <span className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? "w-36 opacity-100" : "w-0 opacity-0"}`}>
                            {item.label}
                          </span>
                        </div>
                        {expanded && (
                          <ChevronDown
                            className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                            size={16}
                          />
                        )}
                      </button>

                      {/* Submenu */}
                      {expanded && isOpen && (
                        <ul className="mt-1 ml-6 space-y-1 overflow-hidden">
                          {item.children.map((child) => {
                            const ChildIcon = child.icon;
                            const childActive = isActive(child.href, child);

                            return (
                              <li key={child.id} className="relative min-w-0 overflow-hidden">
                                <Link
                                  to={child.href}
                                  className={`
                                    w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group
                                    ${
                                      childActive
                                        ? "bg-[#eab308]/80 text-[#1e3a8a] font-semibold"
                                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                                    }
                                    hover:no-underline
                                  `}
                                >
                                  <ChildIcon className={`text-sm shrink-0 ${childActive ? "text-[#1e3a8a]" : "text-slate-500 group-hover:text-white"}`} />
                                  <span className="text-xs whitespace-nowrap">{child.label}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      {/* Tooltip: แสดงเมื่อ Sidebar หุบอยู่ */}
                      {!expanded && (
                        <div className={`
                          absolute left-full rounded-md px-3 py-2 ml-4
                          bg-gray-900 text-white text-sm
                          invisible opacity-20 -translate-x-3 transition-all duration-200
                          group-hover:visible group-hover:opacity-100 group-hover:translate-x-0
                          z-50 whitespace-nowrap shadow-lg pointer-events-none
                        `}>
                          {item.label}
                        </div>
                      )}
                    </>
                  ) : (
                    // Regular menu item without children
                    <>
                      <Link
                        to={item.href}
                        className={`
                          w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
                          ${
                            active
                              ? "bg-[#eab308] text-[#1e3a8a] shadow-lg font-bold"
                              : "text-slate-300 hover:bg-white/10 hover:text-white"
                          }
                          hover:no-underline
                        `}
                      >
                        <Icon
                          className={`text-xl shrink-0 ${
                            active
                              ? "text-[#1e3a8a]"
                              : "text-slate-400 group-hover:text-white"
                          }`}
                        />
                        <span className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? "w-48 opacity-100" : "w-0 opacity-0"}`}>
                          {item.label}
                        </span>
                      </Link>

                      {/* Tooltip: แสดงเมื่อ Sidebar หุบอยู่ */}
                      {!expanded && (
                        <div className={`
                          absolute left-full rounded-md px-3 py-2 ml-4
                          bg-gray-900 text-white text-sm
                          invisible opacity-20 -translate-x-3 transition-all duration-200
                          group-hover:visible group-hover:opacity-100 group-hover:translate-x-0
                          z-50 whitespace-nowrap shadow-lg pointer-events-none
                        `}>
                          {item.label}
                        </div>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-[#1e3a8a] bg-[#1e3a8a]/20">
          <button
            onClick={handleLogout}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-lg
              text-slate-200 border border-slate-600/50
              hover:bg-red-600/90 hover:text-white hover:border-red-600
              transition-all duration-200 shadow-sm
              ${expanded ? "justify-center" : "justify-center"}
            `}
          >
            <LogOut size={18} className="shrink-0" />
            <span className={`font-medium text-sm whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? "w-48 opacity-100" : "w-0 opacity-0"}`}>
              ออกจากระบบ
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default BaseSidebar;
