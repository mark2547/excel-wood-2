import { Outlet, useLocation } from "react-router-dom";
import SidebarContext from "./SidebarContext.jsx";

function BaseLayout({
  sidebar: SidebarComponent,
  isDashboardPath,
}) {
  const location = useLocation();

  const isDashboard = isDashboardPath(location.pathname);

  return (
    <SidebarContext.Provider value={{ sidebarOpen: false }}>
      {/* Main Layout Container */}
      {/* Uses h-screen and overflow-hidden to lock screen (no body scroll) */}
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
        {/* Sidebar - Collapsible flex item */}
        <SidebarComponent />

        {/* Main Content Wrapper - flex-1 fills remaining space */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden">
          {/* Content Area */}
          {/* Dashboard: Full screen with scroll, Other pages: Padded with max width */}
          {isDashboard ? (
            <div className="flex-1 relative w-full overflow-y-auto overflow-x-hidden">
              <Outlet />
            </div>
          ) : (
            <div className="flex-1 relative w-full overflow-auto p-6 scroll-smooth">
              <div className="max-w-screen-2xl mx-auto w-full">
                <Outlet />
              </div>
            </div>
          )}
        </div>
      </div>
    </SidebarContext.Provider>
  );
}

export default BaseLayout;
