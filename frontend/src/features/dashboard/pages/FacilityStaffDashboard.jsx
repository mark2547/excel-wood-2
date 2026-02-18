import { useState } from "react";
import {
  Users,
  Home,
  Filter,
  FileText,
  MapPin,
} from "lucide-react";
import { useDashboardStats } from "../../../hooks/use-dashboard-stats.js";
import { useAmphoes } from "../../../hooks/use-amphoes.js";
import { useTambons } from "../../../hooks/use-tambon.js";
import StatCard from "../../household/components/StatCard";

function FacilityStaffDashboard() {
  const [selectedAmphoeId, setSelectedAmphoeId] = useState("");
  const [selectedTambonId, setSelectedTambonId] = useState("");

  // Use hooks (defaults to Sakon Nakhon automatically)
  const { data: amphoes = [] } = useAmphoes();
  const { data: tambons = [] } = useTambons(selectedAmphoeId);

  // Filters for stats (location filters only)
  const filters = {
    ...(selectedAmphoeId && { amphoeId: selectedAmphoeId }),
    ...(selectedTambonId && { tambonId: selectedTambonId }),
    limit: 20,
  };

  // Stats only (no households)
  const { data: statsData, isLoading: loading, error } = useDashboardStats(filters);
  const stats = statsData?.data;

  // Show loading state
  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 font-sans">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
          <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <p className="text-gray-800 font-medium">เกิดข้อผิดพลาด</p>
          <p className="text-gray-600 text-sm mt-1">{error?.message || String(error)}</p>
          <p className="text-gray-500 text-xs mt-2">
            กรุณาตรวจสอบว่า Backend Server ทำงานอยู่
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">หน้าแรก</h1>
          <p className="text-gray-600 mt-1">ภาพรวมข้อมูลประชากรและการสำรวจ</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={18} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">กรองข้อมูล</h3>
        </div>
        <div className="w-full px-4 py-3 bg-linear-to-r from-[#1e3a8a] to-[#1e40af] rounded-lg flex items-center gap-3 mb-4 shadow-md">
          <div className="bg-white/20 p-2 rounded-lg">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-blue-100">จังหวัด</p>
            <p className="text-base font-bold text-white">สกลนคร</p>
          </div>
          <div className="bg-yellow-400 text-[#1e3a8a] px-3 py-1 rounded-full text-xs font-semibold">
            ทั้งหมด
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              อำเภอ
            </label>
            <select
              value={selectedAmphoeId}
              onChange={(e) => setSelectedAmphoeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">ทั้งหมด</option>
              {amphoes.map((amphoe) => (
                <option key={amphoe.id} value={amphoe.id}>
                  {amphoe.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ตำบล
            </label>
            <select
              value={selectedTambonId}
              onChange={(e) => setSelectedTambonId(e.target.value)}
              disabled={!selectedAmphoeId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">ทั้งหมด</option>
              {tambons.map((tambon) => (
                <option key={tambon.id} value={tambon.id}>
                  {tambon.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedAmphoeId("");
                setSelectedTambonId("");
              }}
              className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              ล้างตัวกรอง
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="ประชากรทั้งหมด"
          value={stats?.totalMembers || 0}
          subtext="คน"
          icon={Users}
          color="bg-indigo-500"
        />
        <StatCard
          title="การสำรวจ"
          value={stats?.totalSurveys || 0}
          subtext="รอบการสำรวจ"
          icon={FileText}
          color="bg-emerald-500"
        />
        <StatCard
          title="ผู้สูงอายุ (60+)"
          value={stats?.ageGroups?.["60+"] || 0}
          subtext="คน"
          icon={Home}
          color="bg-purple-500"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Type Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">
              การกระจายตัวตามประะเภทกลุ่มเป้าหมาย
            </h3>
          </div>
          <div className="p-5">
            {stats?.patientTypeStats && stats.patientTypeStats.length > 0 ? (
              <div className="space-y-3">
                {stats.patientTypeStats.map((type, index) => {
                  const total = stats.patientTypeStats.reduce(
                    (sum, t) => sum + t.count,
                    0
                  );
                  const percentage =
                    total > 0 ? ((type.count / total) * 100).toFixed(1) : 0;
                  const colors = [
                    "bg-red-500",
                    "bg-orange-500",
                    "bg-yellow-500",
                    "bg-blue-500",
                    "bg-gray-400",
                  ];
                  const color = colors[index % colors.length];

                  return (
                    <div key={type.id || "null"}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {type.name}
                        </span>
                        <span className="text-sm text-gray-600">
                          {type.count} คน ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className={`${color} h-2.5 rounded-full transition-all duration-300`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">ไม่มีข้อมูล</p>
            )}
          </div>
        </div>

        {/* Age Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">
              การกระจายตัวตามช่วงอายุ
            </h3>
          </div>
          <div className="p-5">
            {stats?.ageGroups ? (
              <div className="space-y-3">
                {Object.entries(stats.ageGroups).map(([range, count]) => {
                  const total = Object.values(stats.ageGroups).reduce(
                    (sum, c) => sum + c,
                    0
                  );
                  const percentage =
                    total > 0 ? ((count / total) * 100).toFixed(1) : 0;
                  const colorMap = {
                    "0-14": "bg-green-500",
                    "15-59": "bg-blue-500",
                    "60+": "bg-purple-500",
                  };

                  return (
                    <div key={range}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          อายุ {range} ปี
                        </span>
                        <span className="text-sm text-gray-600">
                          {count} คน ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className={`${colorMap[range]} h-2.5 rounded-full transition-all duration-300`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">ไม่มีข้อมูล</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FacilityStaffDashboard;


// function FacilityStaffDashboard() {
//   return (
//     <div className="flex items-center justify-center h-screen bg-slate-50 font-sans">
//       <div className="text-center">
//         <h1 className="text-4xl font-bold text-[#1e3a8a] mb-4">Facility Admin Dashboard</h1>
//         <p className="text-gray-600 text-lg">หน้า dashboard สำหรับผู้ดูแลระบบส่วนกลาง</p>
//       </div>
//     </div>
//   );
// }

// export default FacilityStaffDashboard;