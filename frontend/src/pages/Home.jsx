import { useNavigate } from "react-router-dom";
import {
  UserRoundCog,
  UserRound,
  LogIn,
  LogOut,
  LayoutDashboard,
  Building2,
  CheckCircle2,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { usePermission } from "../auth/hooks/use-permission.js";
import { logout as logoutAPI } from "../services/auth-api";
import useAuthStore from "../stores/auth-store";

function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutFromStore = useAuthStore((state) => state.logout);
  const { data: authData, isLoading: authLoading } = usePermission();
  const user = authData?.user;
  const isAuthenticated = !!user; // User exists = authenticated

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

  const getRoleLabel = () => {
    // Use first role from roles array (new RBAC)
    if (!user?.roles || user.roles.length === 0) return "ผู้ใช้งานทั่วไป";

    const role = user.roles[0];
    const roleLabels = {
      CENTRAL_ADMIN: "ผู้ดูแลระบบกองกลาง",
      FACILITY_ADMIN: "ผู้ดูแลระบบหน่วยบริการ",
      FACILITY_STAFF: "เจ้าหน้าที่หน่วยบริการ",
    };
    return roleLabels[role] || "ผู้ใช้งานทั่วไป";
  };

  const getRoleIcon = () => {
    // Use first role from roles array (new RBAC)
    if (!user?.roles || user.roles.length === 0) {
      return <UserRound size={64} className="text-gray-400" />;
    }

    const role = user.roles[0];
    if (role === "CENTRAL_ADMIN" || role === "FACILITY_ADMIN") {
      return <UserRoundCog size={64} className="text-[#eab308]" />;
    }
    return <UserRound size={64} className="text-[#1e3a8a]" />;
  };

  return (
    // พื้นหลังสีเทาอ่อน Theme ราชการ
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Top Gradient Strip */}
      <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-[#1e3a8a] via-[#fbbf24] to-[#1e3a8a] z-50"></div>

      <div className="w-full max-w-2xl z-10">
        {/* Header Section (เหมือนหน้า Login) */}
        <div className="text-center mb-8">
          {/* Emblem Placeholder */}
          <div className="inline-flex items-center justify-center w-24 h-24 mb-4 drop-shadow-md">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-[#eab308]/30 shadow-sm">
              {/* ใส่รูปตราครุฑ/ตราจังหวัด ตรงนี้ */}
              <img
                src="/assets/logo.jpg"
                alt="ตราสัญลักษณ์"
                className="w-14 h-14 object-contain"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML =
                    '<span class="text-3xl">🏛️</span>';
                }}
              />
            </div>
          </div>

          <h1 className="text-xl font-bold text-[#1e3a8a] mb-1">
            ระบบฐานข้อมูลผู้มีสิทธิ์ได้รับการฟื้นฟูสมรรถภาพ <br></br>
            และการยืมคืนอุปกรณ์เครื่องช่วยความพิการ
          </h1>
          <p className="text-gray-600 font-semibold text-sm mt-1">
            องค์การบริหารส่วนจังหวัดสกลนคร
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308]">
          <div className="p-8 md:p-10">
            {isAuthenticated ? (
              // --- Logged In View ---
              <div className="text-center">
                {/* User Profile Card */}
                <div className="bg-blue-50/50 rounded-xl p-6 border border-blue-100 mb-8 inline-block w-full max-w-sm mx-auto">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-white rounded-full shadow-sm border border-gray-100">
                      {getRoleIcon()}
                    </div>
                  </div>

                  <h2 className="text-xl font-bold text-gray-800 mb-1">
                    ยินดีต้อนรับ, {user?.fname} {user?.lname}
                  </h2>

                  <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 px-3 py-1 rounded-full mt-2">
                    <span className="w-2 h-2 rounded-full bg-[#1e3a8a]"></span>
                    <span className="text-sm font-semibold text-[#1e3a8a]">
                      {getRoleLabel()}
                    </span>
                  </div>

                  <p className="text-gray-500 text-sm mt-3 font-mono">
                    Username: {user?.username}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid gap-4 max-w-sm mx-auto">
                  <a
                    href="/central/admin"
                    className="w-full px-6 py-3.5 bg-[#1e3a8a] text-white rounded-md hover:bg-[#172554] transition-all flex items-center justify-center font-bold shadow-sm"
                  >
                    <LayoutDashboard size={20} className="mr-2.5" />
                    เข้าสู่ระบบงาน (Dashboard)
                  </a>

                  <button
                    onClick={handleLogout}
                    className="w-full px-6 py-3.5 bg-white border border-red-200 text-red-600 rounded-md hover:bg-red-50 hover:border-red-300 transition-all flex items-center justify-center font-semibold"
                  >
                    <LogOut size={20} className="mr-2.5" />
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            ) : (
              // --- Not Logged In View ---
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-3">
                  ยินดีต้อนรับสู่ระบบ
                </h2>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  เลือกการเข้าสู่ระบบ
                </p>

                {/* Login Type Buttons */}
                <div className="grid gap-6 max-w-md mx-auto mb-8">
                  {/* กองทุนฟื้นฟูสมรรถภาพ */}
                  <div
                    onClick={() => navigate("/login/central")}
                    className="cursor-pointer rounded-xl border border-blue-900/10 bg-white p-6 shadow-md hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-blue-900">
                          กองทุนฟื้นฟูสมรรถภาพ
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          เข้าสู่ระบบสำหรับหน่วยงานกองทุน
                        </p>
                      </div>

                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-900 text-white group-hover:bg-blue-950 transition">
                        <LogIn size={20} />
                      </div>
                    </div>
                  </div>

                  {/* รพ.สต. */}
                  <div
                    onClick={() => navigate("/login/facility")}
                    className="cursor-pointer rounded-xl border border-green-900/10 bg-white p-6 shadow-md hover:shadow-lg transition-all group"
                  >
                    <div className="flex justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-green-800">
                          โรงพยาบาลส่งเสริมสุขภาพตำบล
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                          เข้าสู่ระบบสำหรับโรงพยาบาลส่งเสริมสุขภาพตำบล
                        </p>
                      </div>

                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-700 text-white group-hover:bg-green-800 transition">
                        <LogIn size={20} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center rounded-b-lg"></div>
        </div>
      </div>
    </div>
  );
}

export default Home;
