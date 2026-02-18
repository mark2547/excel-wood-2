import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Hospital,
  Eye,
  MapPin,
  Plus,
  Edit,
  ChevronLeft,
  ChevronRight,
  Filter,
  Map,
  X,
} from "lucide-react";
import { useFacilities } from "../hooks/use-facility.js";
import { useAmphoes } from "../../../hooks/use-amphoes";

function FacilityList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL params as source of truth
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const urlAmphoe = searchParams.get("amphoe") || "";
  const limit = 20;

  // Local state for inputs
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [amphoeFilter, setAmphoeFilter] = useState(urlAmphoe);

  // Use hook for amphoes
  const { data: amphoes = [] } = useAmphoes();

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

  // Handle clear/reset filters
  const handleClear = () => {
    setSearchTerm("");
    setAmphoeFilter("");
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

  // Handle amphoe filter change
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    if (amphoeFilter) {
      newParams.set("amphoe", amphoeFilter);
    } else {
      newParams.delete("amphoe");
    }
    newParams.set("page", "1");
    setSearchParams(newParams);
  }, [amphoeFilter]);

  // TanStack Query - fetch facilities
  const { data: response, isLoading } = useFacilities({
    search: urlSearch,
    amphoe: urlAmphoe,
    page: urlPage,
    limit,
  });

  // Extract data
  const facilities = response?.data || [];
  const pagination = response?.pagination || null;

  // Debug: log URL params
  console.log("🔍 URL Params:", { urlSearch, urlAmphoe, urlPage });
  console.log("🔍 Sending to API:", {
    search: urlSearch,
    amphoe: urlAmphoe,
    page: urlPage,
  });
  console.log("🔍 Received facilities:", facilities.length, "items");

  const handleEditClick = (e, facilityId) => {
    e.stopPropagation();
    navigate(`/central/admin/facilities/edit/${facilityId}`);
  };

  const handleMapClick = (e, facility) => {
    e.stopPropagation();
    if (facility.latitude && facility.longitude) {
      const mapUrl = `https://www.google.com/maps?q=${facility.latitude},${facility.longitude}`;
      window.open(mapUrl, "_blank");
    }
  };

  const handlePageChange = (page) => {
    // Sync with URL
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
            <Hospital className="text-[#eab308]" size={28} />
            ทะเบียนหน่วยงาน (รพ.สต.)
          </h1>
          <p className="text-gray-500 mt-1 text-sm pl-9">
            ระบบจัดการฐานข้อมูลหน่วยงานที่ให้บริการ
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
                  placeholder="ค้นหาชื่อหรือรหัส รพ.สต...."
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
              {(urlSearch || urlAmphoe) && (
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

        {/* Amphoe Filter + Add Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={amphoeFilter}
              onChange={(e) => setAmphoeFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm bg-white"
            >
              <option value="">ทุกอำเภอ</option>
              {amphoes.map((amphoe) => (
                <option key={amphoe.id} value={amphoe.name}>
                  {amphoe.name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => navigate("/central/admin/facilities/create")}
            className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            เพิ่ม รพ.สต.
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Loading overlay for table */}
        {isLoading && facilities.length > 0 && (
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
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider w-32 border-r border-gray-200"
                >
                  รหัส
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ชื่อ รพ.สต.
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ที่อยู่
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  พิกัด
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-24 border-r border-gray-200"
                >
                  แผนที่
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
              {isLoading && facilities.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                facilities.map((facility, index) => (
                  <tr
                    key={facility.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    {/* ลำดับ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 border-r border-gray-200">
                      {(urlPage - 1) * limit + index + 1}
                    </td>

                    {/* รหัส */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm text-gray-700 font-mono">
                        {facility.code || "-"}
                      </span>
                    </td>

                    {/* ชื่อ รพ.สต. */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm font-bold text-[#1e3a8a]">
                        {facility.name}
                      </span>
                    </td>

                    {/* ที่อยู่ */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <div className="flex items-center text-sm text-gray-700 gap-2">
                        <MapPin size={16} className="text-gray-400" />
                        <div className="flex flex-col">
                          <span>
                            {facility.amphoe?.name
                              ? `อ.${facility.amphoe.name}`
                              : "-"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {facility.tambon?.name
                              ? `ต.${facility.tambon.name}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* พิกัด */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <div className="flex flex-col text-xs text-gray-600 gap-1">
                        {facility.latitude && facility.longitude ? (
                          <>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400">Lat:</span>
                              <span className="font-mono">
                                {String(facility.latitude)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400">Lng:</span>
                              <span className="font-mono">
                                {String(facility.longitude)}
                              </span>
                            </div>
                          </>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </div>
                    </td>

                    {/* แผนที่ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-gray-200">
                      <button
                        onClick={(e) => handleMapClick(e, facility)}
                        disabled={!facility.latitude || !facility.longitude}
                        className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
                        title="เปิด Google Map"
                      >
                        <Map size={16} />
                      </button>
                    </td>

                    {/* ปุ่มจัดการ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() =>
                            navigate(`/central/admin/facilities/${facility.id}`)
                          }
                          className="p-2 text-[#1e3a8a] bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                          title="ดูรายละเอียด"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={(e) => handleEditClick(e, facility.id)}
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                          title="แก้ไขข้อมูล"
                        >
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {facilities.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50">
            <Hospital size={48} className="text-gray-300 mb-2" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูล รพ.สต.
            </p>
            <p className="text-sm">
              {urlSearch || amphoeFilter
                ? "ไม่พบรายการที่ตรงกับเงื่อนไขที่ค้นหา"
                : 'คลิกปุ่ม "เพิ่ม รพ.สต." เพื่อเริ่มใช้งาน'}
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
                        className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${
                          pageItem === urlPage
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

export default FacilityList;
