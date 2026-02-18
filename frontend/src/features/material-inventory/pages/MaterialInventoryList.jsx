import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Package,
  CheckCircle,
  AlertCircle,
  TrendingDown,
  Archive,
  Edit,
  Trash2,
} from "lucide-react";
import { useMaterialInventories, useDeleteMaterialInventory } from "../hooks/use-material-inventory.js";
import { confirmDanger } from "../../../libs/sweetalert.js";
import Swal from "sweetalert2";

const materialStatusConfig = {
  high_stock: {
    label: "สต็อกเพียงพอ",
    color: "text-green-600",
    borderColor: "border-green-500",
    bgColor: "bg-green-50",
    iconBg: "bg-green-200",
    icon: CheckCircle,
  },
  low_stock: {
    label: "สต็อกน้อย",
    color: "text-yellow-600",
    borderColor: "border-yellow-500",
    bgColor: "bg-yellow-50",
    iconBg: "bg-yellow-200",
    icon: TrendingDown,
  },
  critical: {
    label: "วิกฤต",
    color: "text-orange-600",
    borderColor: "border-orange-500",
    bgColor: "bg-orange-50",
    iconBg: "bg-orange-200",
    icon: AlertCircle,
  },
  out_of_stock: {
    label: "หมดสต็อก",
    color: "text-red-600",
    borderColor: "border-red-500",
    bgColor: "bg-red-50",
    iconBg: "bg-red-200",
    icon: Archive,
  },
};

// Calculate stats from inventories
const calculateStats = (inventories) => {
  return {
    total: inventories.length,
    high_stock: inventories.filter((i) => i.quantity > 100).length,
    low_stock: inventories.filter((i) => i.quantity > 0 && i.quantity <= 100).length,
    critical: inventories.filter((i) => i.quantity > 0 && i.quantity <= 20).length,
    out_of_stock: inventories.filter((i) => i.quantity === 0).length,
  };
};

// Get material status based on quantity
const getMaterialStatus = (quantity) => {
  if (quantity === 0) return "out_of_stock";
  if (quantity <= 20) return "critical";
  if (quantity <= 100) return "low_stock";
  return "high_stock";
};

function MaterialList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL เป็น source of truth - ดึงค่าจาก URL params
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const limit = 10;

  // TanStack Query - material inventories list
  const { data: response, isLoading } = useMaterialInventories({
    search: urlSearch,
    page: urlPage,
    limit,
  });

  const inventories = response?.data || [];
  const pagination = response?.pagination || null;

  // Calculate stats client-side
  const materialStats = calculateStats(inventories);

  // Local state สำหรับ input
  const [searchTerm, setSearchTerm] = useState(urlSearch);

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
  const { mutate: deleteMaterialMutate } = useDeleteMaterialInventory({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "ลบวัสดุสำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    },
    onError: (err) => {
      Swal.fire({
        icon: "error",
        title: err.response?.data?.message || err.message || "ไม่สามารถลบวัสดุได้",
        confirmButtonColor: "#1e3a8a",
      });
    },
  });

  const handleDelete = async (facilityId, materialCategoryId) => {
    const result = await confirmDanger(
      "ยืนยันการลบข้อมูล?",
      "หากลบแล้วจะไม่สามารถกู้คืนข้อมูลได้"
    );
    if (!result.isConfirmed) {
      return;
    }
    deleteMaterialMutate({ facilityId, materialCategoryId });
  };

  const handlePageChange = (page) => {
    // Sync กับ URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Custom Loading Spinner
  if (isLoading && inventories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="mt-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <Package className="text-[#eab308]" size={28} />
            จัดการวัสดุ
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            ระบบจัดการคงคลังวัสดุ
          </p>
        </div>
        <button
          onClick={() => navigate("/facility/staff/materials/create")}
          className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          เพิ่มวัสดุใหม่
        </button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {/* Total Card */}
        <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 border-l-4 border-indigo-500 p-5 flex items-center justify-between group">
          <div>
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">
              ทั้งหมด
            </p>
            <p className="text-3xl font-bold text-gray-800 mt-1">
              {materialStats?.total?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-indigo-100 p-3 rounded-full group-hover:scale-110 transition-transform">
            <Package className="w-6 h-6 text-indigo-600" />
          </div>
        </div>

        {/* Status Cards */}
        {Object.entries(materialStatusConfig).map(([statusKey, config]) => {
          const Icon = config.icon;
          const count = materialStats?.[statusKey] || 0;

          return (
            <div
              key={statusKey}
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
              ค้นหาวัสดุ
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="ระบุชื่อวัสดุ..."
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
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  วัสดุ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  ประเภท
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  ราคาต่อหน่วย (บาท)
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
                  จำนวนคงเหลือ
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
              {inventories.map((inventory, index) => {
                const material = inventory.materialCategory;
                const status = getMaterialStatus(inventory.quantity);
                const statusConfig = materialStatusConfig[status];

                return (
                  <tr
                    key={`${inventory.facilityId}-${inventory.materialCategoryId}`}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                      {(urlPage - 1) * limit + index + 1}
                    </td>

                    {/* วัสดุ */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-[#1e3a8a]">
                        {material?.name || "-"}
                      </span>
                    </td>

                    {/* ประเภท */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {material?.name || "-"}
                    </td>

                    {/* ราคาต่อหน่วย */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {material?.price
                        ? parseFloat(material.price).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : "-"}
                    </td>

                    {/* จำนวนคงเหลือ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                      <span
                        className={`font-semibold ${
                          inventory.quantity === 0
                            ? "text-red-600"
                            : inventory.quantity <= 20
                            ? "text-orange-600"
                            : inventory.quantity <= 100
                            ? "text-yellow-600"
                            : "text-green-600"
                        }`}
                      >
                        {inventory.quantity.toLocaleString()} {material?.unit || ""}
                      </span>
                    </td>

                    {/* สถานะ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <MaterialStatusBadge status={status} />
                    </td>

                    {/* ปุ่มจัดการ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() =>
                            navigate(
                              `/facility/staff/materials/edit/${inventory.facilityId}/${inventory.materialCategoryId}`
                            )
                          }
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors shadow-sm"
                          title="แก้ไข"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(inventory.facilityId, inventory.materialCategoryId)
                          }
                          className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors shadow-sm"
                          title="ลบ"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {inventories.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50">
            <Package size={48} className="text-gray-300 mb-2" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูลวัสดุ
            </p>
            <p className="text-sm">ลองปรับคำค้นหาใหม่อีกครั้ง</p>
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

// Material Status Badge Component
function MaterialStatusBadge({ status }) {
  const config = materialStatusConfig[status] || {
    label: status,
    className: "bg-gray-50 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${config.className}`}
    >
      {config.label}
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

export default MaterialList;
