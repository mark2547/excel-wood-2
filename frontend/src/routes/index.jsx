import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { PublicRoutes } from "./public.routes.jsx";
import { CentralAdminRoutes } from "./central/admin.routes.jsx";
import { FacilityAdminRoutes } from "./facility/admin.routes.jsx";
import { FacilityStaffRoutes } from "./facility/staff.routes.jsx";

// Lazy load NotFound page only (small optimization)
const NotFound = lazy(() => import("../pages/NotFound.jsx"));

/**
 * Loading fallback for lazy loaded routes
 */
function RouteLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#1e3a8a] border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
        <p className="mt-4 text-gray-600">กำลังโหลด...</p>
      </div>
    </div>
  );
}

/**
 * Main App Router
 * Aggregates all route groups and provides routing configuration
 *
 * This replaces the monolithic AppRoutes.jsx file
 * Each route group is now in its own file for better maintainability
 *
 * Note: Dashboard routes are not lazy loaded to avoid React Router compatibility issues
 * The code splitting from vite.config.js already separates them by role
 */
function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          {PublicRoutes()}
          {CentralAdminRoutes()}
          {FacilityAdminRoutes()}
          {FacilityStaffRoutes()}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRoutes;
