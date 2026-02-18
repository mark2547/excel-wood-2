import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Image,
  PackageSearch,
  Filter,
  Pencil,
  Trash2,
  ArrowLeft,
  Package,
  CheckCircle,
  XCircle,
  Wrench,
  Archive,
} from "lucide-react";
import { useEquipments, useDeleteEquipment, useEquipmentStats } from "../hooks/use-equipment.js";
import { useEquipmentStatuses } from "../hooks/use-equipment-status.js";
import { BASE_URL } from "../../../libs/axios.js";
import Swal from "sweetalert2";
import { confirmDanger } from "../../../libs/sweetalert.js";


const statusIcons = {
  AVAILABLE: CheckCircle,
  BORROWED: ArrowLeft,
  BROKEN: XCircle,
  MAINTENANCE: Wrench,
  RETIRED: Archive,
};

const statusColors = {
  AVAILABLE: {
    color: "text-green-600",
    borderColor: "border-green-500",
    bgColor: "bg-green-50",
    iconBg: "bg-green-200",
  },
  BORROWED: {
    color: "text-blue-600",
    borderColor: "border-blue-500",
    bgColor: "bg-blue-50",
    iconBg: "bg-blue-200",
  },
  BROKEN: {
    color: "text-red-600",
    borderColor: "border-red-500",
    bgColor: "bg-red-50",
    iconBg: "bg-red-200",
  },
  MAINTENANCE: {
    color: "text-orange-600",
    borderColor: "border-orange-500",
    bgColor: "bg-orange-50",
    iconBg: "bg-orange-200",
  },
  RETIRED: {
    color: "text-gray-600",
    borderColor: "border-gray-500",
    bgColor: "bg-gray-50",
    iconBg: "bg-gray-200",
  },
};

function EquipmentList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL เป็น source of truth - ดึงค่าจาก URL params
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const urlStatus = searchParams.get("status") || "";
  const limit = 10;

  // TanStack Query - equipment list, stats & statuses
  const { data: response, isLoading } = useEquipments({
    search: urlSearch,
    status: urlStatus,
    page: urlPage,
    limit,
  });
  const { data: stats } = useEquipmentStats();
  const { data: statuses = [] } = useEquipmentStatuses();

  const equipments = response?.data || [];
  const pagination = response?.pagination || null;

  // Extract stats data
  const statsData = stats?.data || stats;
  const equipmentStats = statsData?.stats || {};

  // Local state สำหรับ input
  const [searchTerm, setSearchTerm] = useState(urlSearch);

  // Create status map from API data
  const statusMap = {};
  const statusIconMap = {};
  statuses.forEach((status) => {
    statusMap[status.name] = {
      label: status.label,
      ...(statusColors[status.name] || statusColors.AVAILABLE),
    };
    statusIconMap[status.name] = statusIcons[status.name] || Package;
  });

  // Generate filter options from API data with "All" option
  const equipmentStatusOptions = [
    { value: "", label: "ทั้งหมด" },
    ...statuses.map((status) => ({
      value: status.name,
      label: status.label,
    })),
  ];

  // Initialize default page in URL on first load
  useEffect(() => {
    if (!searchParams.get("page")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("page", "1");
      setSearchParams(newParams);
    }
  }, []);

  // Handle search with button
  const handleSearch = () => {
    const newParams = new URLSearchParams(searchParams);
    if (searchTerm) {
      newParams.set("search", searchTerm);
    } else {
      newParams.delete("search");
    }
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  // Handle Enter key press
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // TanStack Query mutation สำหรับลบ
  const { mutate: deleteEquipmentMutate } = useDeleteEquipment({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "ลบครุภัณฑ์สำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถลบครุภัณฑ์ได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const handleDelete = async (id) => {
    const result = await confirmDanger(
      "ยืนยันการลบข้อมูล?",
      "หากลบแล้วจะไม่สามารถกู้คืนข้อมูลได้"
    );
    if (!result.isConfirmed) {
      return;
    }
    deleteEquipmentMutate(id);
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;

    // Sync กับ URL
    const newParams = new URLSearchParams(searchParams);
    if (newStatus) {
      newParams.set("status", newStatus);
    } else {
      newParams.delete("status");
    }
    newParams.set("page", "1"); // Reset page เมื่อเปลี่ยน filter
    setSearchParams(newParams);
  };

  const handlePageChange = (page) => {
    // Sync กับ URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <PackageSearch className="text-[#eab308]" size={28} />
            จัดการครุภัณฑ์
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            ระบบจัดการทะเบียนและข้อมูลครุภัณฑ์ฟื้นฟูสมรรถภาพ
          </p>
        </div>
        <button
          onClick={() => navigate("/facility/staff/equipments/create")}
          className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          เพิ่มครุภัณฑ์ใหม่
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-5">
        {/* Total Card */}
        <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 border-l-4 border-indigo-500 p-5 flex items-center justify-between group">
          <div>
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">
              ทั้งหมด
            </p>
            <p className="text-3xl font-bold text-gray-800 mt-1">
              {equipmentStats?.total?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-indigo-100 p-3 rounded-full group-hover:scale-110 transition-transform">
            <Package className="w-6 h-6 text-indigo-600" />
          </div>
        </div>

        {/* Status Cards from API */}
        {statuses.map((status) => {
          const config = statusMap[status.name] || {
            label: status.label,
            color: "text-gray-600",
            borderColor: "border-gray-500",
            bgColor: "bg-gray-50",
            iconBg: "bg-gray-200",
          };
          const Icon = statusIconMap[status.name] || Package;
          const count = equipmentStats?.[status.name.toLowerCase()] || 0;

          return (
            <div
              key={status.id}
              className={`bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 border-l-4 ${config.borderColor} p-5 flex items-center justify-between group`}
            >
              <div>
                <p
                  className={`text-sm font-semibold ${config.color} uppercase tracking-wide`}
                >
                  {config.label}
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {count.toLocaleString()}
                </p>
              </div>
              <div
                className={`${config.iconBg} p-3 rounded-full group-hover:scale-110 transition-transform`}
              >
                <Icon className={`w-6 h-6 ${config.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-lg shadow-md border-t-4 border-[#eab308] p-5">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              ค้นหาข้อมูล
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="ระบุรหัสครุภัณฑ์..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full pl-10 pr-20 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
              />
              <button
                onClick={handleSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#1e3a8a] text-white rounded-md text-xs font-medium hover:bg-[#172554] transition-colors"
              >
                ค้นหา
              </button>
            </div>
          </div>

          {/* Status Filter */}
          <div className="w-full md:w-56">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              สถานะครุภัณฑ์
            </label>
            <div className="relative">
              <Filter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <select
                value={urlStatus}
                onChange={handleStatusChange}
                className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent appearance-none cursor-pointer"
              >
                {equipmentStatusOptions.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
          <div className="text-xs text-gray-500">
            ผลการค้นหา:{" "}
            <span className="font-bold text-[#1e3a8a]">
              {pagination?.total?.toLocaleString() || 0}
            </span>{" "}
            รายการ
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-16">
                  ลำดับ
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-24">
                  รูปภาพ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  รหัสครุภัณฑ์
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  หมวดหมู่
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
                  สถานะ
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {equipments.map((equipment, index) => (
                <tr
                  key={equipment.id}
                  className="hover:bg-blue-50/30 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                    {(urlPage - 1) * limit + index + 1}
                  </td>

                  {/* รูปภาพ */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center">
                      {equipment.equipmentImages &&
                      equipment.equipmentImages.length > 0 ? (
                        <img
                          src={`${BASE_URL}${equipment.equipmentImages[0].url}`}
                          alt={equipment.code}
                          className="h-12 w-12 object-cover rounded-md border border-gray-200 shadow-sm"
                        />
                      ) : (
                        <div className="h-12 w-12 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center">
                          <Image className="text-gray-300" size={20} />
                        </div>
                      )}
                    </div>
                  </td>

                  {/* รหัสครุภัณฑ์ */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      {equipment.code}
                    </span>
                  </td>

                  {/* หมวดหมู่ */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-gray-700">
                        {equipment.equipmentType?.name || "-"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {equipment.category?.name || "-"}
                      </span>
                      <span className="text-xs text-gray-400">
                        หน่วย: {equipment.category?.unit || "-"}
                      </span>
                    </div>
                  </td>

                  {/* สถานะ */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <StatusBadge status={equipment.status?.name} />
                  </td>

                  {/* ปุ่มจัดการ */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/facility/staff/equipments/edit/${equipment.id}`
                          )
                        }
                        className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors shadow-sm"
                        title="แก้ไข"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(equipment.id)}
                        className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors shadow-sm"
                        title="ลบ"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {equipments.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50">
            <PackageSearch size={48} className="text-gray-300 mb-2" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูลครุภัณฑ์
            </p>
            <p className="text-sm">ลองปรับคำค้นหาหรือตัวกรองใหม่อีกครั้ง</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            หน้า{" "}
            <span className="font-bold text-[#1e3a8a]">{pagination.page}</span>{" "}
            จาก {pagination.totalPages}
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex items-center px-2">
              {getVisiblePages(pagination.page, pagination.totalPages).map(
                (page, index) => (
                  <span key={index} className="mx-0.5">
                    {page === "..." ? (
                      <span className="px-2 text-gray-400 text-xs">...</span>
                    ) : (
                      <button
                        onClick={() => handlePageChange(page)}
                        className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${
                          page === pagination.page
                            ? "bg-[#1e3a8a] text-white shadow-sm"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {page}
                      </button>
                    )}
                  </span>
                )
              )}
            </div>

            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const config = {
    AVAILABLE: {
      label: "พร้อมให้ยืม",
      className: "bg-green-50 text-green-700 border-green-200",
    },
    BORROWED: {
      label: "ถูกยืม",
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    BROKEN: {
      label: "ชำรุด",
      className: "bg-red-50 text-red-700 border-red-200",
    },
    MAINTENANCE: {
      label: "ซ่อมบำรุง",
      className: "bg-yellow-50 text-yellow-700 border-yellow-200",
    },
    RETIRED: {
      label: "แทงจำหน่าย",
      className: "bg-gray-100 text-gray-600 border-gray-200",
    },
  };

  const statusConfig = config[status] || {
    label: status,
    className: "bg-gray-50 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${statusConfig.className}`}
    >
      {statusConfig.label}
    </span>
  );
}

// Helper function to get visible page numbers
function getVisiblePages(currentPage, totalPages) {
  const pages = [];
  const showPages = 5;

  if (totalPages <= showPages) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    if (currentPage <= 3) {
      for (let i = 1; i <= 4; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 3; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push("...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    }
  }

  return pages;
}

export default EquipmentList;
