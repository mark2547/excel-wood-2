import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus,
  UserCog,
  Phone,
  Mail,
  Building2,
  Pencil,
  ShieldCheck,
  ShieldAlert,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  FileSpreadsheet,
  Loader2,
} from "lucide-react";
import {
  useFacilityAdmins,
  useExportFacilityAdmins,
} from "../hooks/use-facility-admin.js";
import Swal from "sweetalert2";

function FacilityAdminList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL เป็น source of truth - ดึงค่าจาก URL params
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const limit = 20;

  // Local state for search input
  const [searchTerm, setSearchTerm] = useState(urlSearch);

  const exportAdmins = useExportFacilityAdmins();

  const handleExport = () => {
    exportAdmins.mutate({ search: urlSearch });
  };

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

  // Handle clear/reset search
  const handleClear = () => {
    setSearchTerm("");
    const newParams = new URLSearchParams();
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  // Handle Enter key press
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Sync searchTerm เมื่อ URL เปลี่ยน (เช่น จาก back/forward browser)
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  // Initialize default page in URL on first load
  useEffect(() => {
    if (!searchParams.get("page")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("page", "1");
      setSearchParams(newParams);
    }
  }, []);

  // TanStack Query - ดึงข้อมูล facility admins
  const {
    data: response,
    isLoading,
    error,
  } = useFacilityAdmins({
    page: urlPage,
    limit,
    ...(urlSearch && { search: urlSearch }),
  });

  const facilityAdmins = response?.data || [];
  const pagination = response?.pagination;

  const handlePageChange = (page) => {
    // Sync กับ URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Error State
  if (error) {
    const errorMessage = error?.response?.data?.message || error?.message || 'เกิดข้อผิดพลาด';
    return (
      <div className="bg-red-50 border-l-4 border-red-600 text-red-800 px-6 py-4 rounded shadow-sm">
        <p className="font-bold flex items-center gap-2">พบข้อผิดพลาด</p>
        <p className="text-sm mt-1">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <UserCog className="text-[#eab308]" size={28} />
            จัดการผู้ดูแลระบบหน่วยงานที่ให้บริการ
          </h1>
          <p className="text-gray-500 mt-1 text-sm pl-9">
            รายการบัญชีผู้ใช้งานสำหรับเจ้าหน้าที่ดูแลหน่วยที่ให้บริการ (รพ.สต.)
          </p>

          {/* Search Bar */}
          <div className="mt-4 pl-9">
            <div className="flex gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="ค้นหาตามชื่อหรือรหัสหน่วยงาน (รพ.สต.)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors flex items-center gap-2 text-sm"
              >
                <Search size={18} />
                ค้นหา
              </button>
              {urlSearch && (
                <button
                  onClick={handleClear}
                  className="px-5 py-2.5 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 text-sm"
                >
                  <X size={18} />
                  ล้าง
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            disabled={exportAdmins.isPending}
            className="px-5 py-2.5 bg-green-600 text-white rounded-md font-semibold hover:bg-green-700 transition-all shadow-sm flex items-center gap-2 text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {exportAdmins.isPending ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <FileSpreadsheet size={18} />
            )}
            Export Excel
          </button>
          <button
            onClick={() => navigate("/central/admin/facility-admins/create")}
            className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            เพิ่มผู้ดูแลใหม่
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Loading overlay for table */}
        {isLoading && facilityAdmins.length > 0 && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังค้นหา...</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20 border-r border-gray-200"
                >
                  ลำดับ
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ชื่อผู้ใช้ / ชื่อ-สกุล
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  หน่วยงานที่สังกัด
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ข้อมูลติดต่อ
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32 border-r border-gray-200"
                >
                  สถานะ
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-40"
                >
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && facilityAdmins.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                facilityAdmins.map((user, index) => (
                  <tr
                    key={user.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    {/* ลำดับ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 border-r border-gray-200">
                      {(urlPage - 1) * limit + index + 1}
                    </td>

                    {/* ชื่อผู้ใช้ และ ชื่อ-สกุล */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-[#1e3a8a]">
                          {user.username}
                        </span>
                        <span className="text-sm text-gray-600">
                          {user.prefix?.name}{user.prefix?.name && ''}{user.fname} {user.lname}
                        </span>
                      </div>
                    </td>

                    {/* หน่วยงาน */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-sm text-gray-700 gap-2">
                          <Building2 size={16} className="text-gray-400" />
                          <span className="font-medium">{user.facility?.name || "-"}</span>
                        </div>
                        {user.facility?.code && (
                          <div className="text-xs text-gray-500 pl-6">
                            รหัสหน่วยงาน: <span className="font-mono">{user.facility.code}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* ข้อมูลติดต่อ */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center text-xs text-gray-600 gap-2">
                          <Phone size={14} className="text-gray-400" />
                          <span>{user.phone || "-"}</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-600 gap-2">
                          <Mail size={14} className="text-gray-400" />
                          <span>{user.email || "-"}</span>
                        </div>
                      </div>
                    </td>

                    {/* สถานะ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-gray-200">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${user.isActive
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-red-50 text-red-700 border-red-200"
                          }`}
                      >
                        {user.isActive ? (
                          <ShieldCheck size={12} />
                        ) : (
                          <ShieldAlert size={12} />
                        )}
                        {user.isActive ? "ใช้งานปกติ" : "ปิดใช้งาน"}
                      </span>
                    </td>

                    {/* ปุ่มจัดการ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() =>
                            navigate(
                              `/central/admin/facility-admins/edit/${user.id}`
                            )
                          }
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                          title="แก้ไขข้อมูล"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {facilityAdmins.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50">
            <UserCog size={48} className="text-gray-300 mb-2" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูลผู้ดูแลระบบ
            </p>
            <p className="text-sm">
              คลิกปุ่ม "เพิ่มผู้ดูแลใหม่" เพื่อเริ่มใช้งาน
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            หน้า <span className="font-bold text-[#1e3a8a]">{urlPage}</span> จาก{" "}
            {pagination.totalPages}
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button
              onClick={() => handlePageChange(urlPage - 1)}
              disabled={urlPage === 1}
              className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex items-center px-2">
              {getVisiblePages(urlPage, pagination.totalPages).map(
                (pageItem, index) => (
                  <span key={index} className="mx-0.5">
                    {pageItem === "..." ? (
                      <span className="px-2 text-gray-400 text-xs">...</span>
                    ) : (
                      <button
                        onClick={() => handlePageChange(pageItem)}
                        className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${pageItem === urlPage
                          ? "bg-[#1e3a8a] text-white shadow-sm"
                          : "text-gray-600 hover:bg-gray-100"
                          }`}
                      >
                        {pageItem}
                      </button>
                    )}
                  </span>
                )
              )}
            </div>

            <button
              onClick={() => handlePageChange(urlPage + 1)}
              disabled={urlPage === pagination.totalPages}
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

export default FacilityAdminList;
