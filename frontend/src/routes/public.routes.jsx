import { Route, Navigate } from 'react-router-dom';
import useAuthStore from '../stores/auth-store.js';
import Home from '../pages/Home.jsx';
// import Login from '../pages/Login.jsx';
import CentralLogin from '../pages/CentralLogin.jsx';
import FacilityLogin from '../pages/FacilityLogin.jsx';

// import PatientVerificationPage from '../PatientVerificationPage.jsx';

/**
 * Login Wrapper
 * Redirects authenticated users to appropriate dashboard based on their roles
 *
 * Uses roles array (new RBAC) instead of single role field (legacy)
 * Uses useAuthStore to check if user just logged in (for redirect purposes)
 */
function LoginWrapper({ LoginComponent }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  // If user just logged in (via login form), redirect to dashboard
  if (isAuthenticated && user?.roles) {
    // Role to route mapping
    const dashboardRoutes = {
      "CENTRAL_ADMIN": "/central/admin",
      "FACILITY_ADMIN": "/facility/admin",
      "FACILITY_STAFF": "/facility/staff",
    };

    // Find first matching role and redirect
    for (const role of user.roles) {
      if (dashboardRoutes[role]) {
        return <Navigate to={dashboardRoutes[role]} replace />;
      }
    }

    return <Navigate to="/" replace />;
  }

  return <LoginComponent />;
}

/**
 * Public Routes
 * Routes accessible without authentication
 * Includes: Home, Login pages
 */
export function PublicRoutes() {
  return (
    <>
      <Route path="/" element={<Home />} />
      <Route path="/test" element={<div>Test Page</div>} />

      {/* <Route path="/login" element={<LoginWrapper LoginComponent={Login} />} /> */}
      <Route path="/login/central" element={<LoginWrapper LoginComponent={CentralLogin} />} />
      <Route path="/login/facility" element={<LoginWrapper LoginComponent={FacilityLogin} />} />
    </>
  );
}
