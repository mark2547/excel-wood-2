import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, User, Plus, Edit, ChevronLeft, ChevronRight, X, FileSpreadsheet, Loader2 } from "lucide-react";
import { useMembers, useExportMembers } from "../hooks/use-member";

function MemberList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL params as source of truth
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const limit = 20;

  // Local state for inputs
  const [searchTerm, setSearchTerm] = useState(urlSearch);

  const exportMembers = useExportMembers();

  const handleExport = () => {
    exportMembers.mutate({ search: urlSearch });
  };

  // Initialize default page in URL on first load
  useEffect(() => {
    if (!searchParams.get("page")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("page", "1");
      setSearchParams(newParams);
    }
  }, []);

  const { data, isLoading } = useMembers({ search: urlSearch, page: urlPage, limit });

  const members = data?.data || [];
  const meta = data?.meta;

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

  const handlePageChange = (page) => {
    // Sync with URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Helper function to get visible page numbers (from FacilityList)
  const getVisiblePages = (currentPage, totalPages) => {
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
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <User className="text-[#eab308]" size={28} />
            รายชื่อประชากร
          </h1>
          <p className="text-gray-500 mt-1 text-sm pl-9">
            จัดการข้อมูลประชากรทั้งหมด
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
                  placeholder="ค้นหาชื่อ นามสกุล หรือเลขบัตรประชาชน..."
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

        {/* Add Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            disabled={exportMembers.isPending}
            className="px-5 py-2.5 bg-green-600 text-white rounded-md font-semibold hover:bg-green-700 transition-all shadow-sm flex items-center gap-2 text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {exportMembers.isPending ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <FileSpreadsheet size={18} />
            )}
            Export Excel
          </button>
          <button
            onClick={() => navigate("/facility/staff/member/create")}
            className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            เพิ่มประชากรใหม่
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Loading overlay for table */}
        {isLoading && members.length > 0 && (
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
                  เลขบัตรประชาชน
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ชื่อ-นามสกุล
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  หมู่บ้าน
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200"
                >
                  ตำบล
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
              {isLoading && members.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                members.map((member, index) => (
                  <tr
                    key={member.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    {/* ลำดับ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 border-r border-gray-200">
                      {(urlPage - 1) * limit + index + 1}
                    </td>

                    {/* เลขบัตรประชาชน */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm text-gray-700 font-mono">
                        {member.citizenId}
                      </span>
                    </td>

                    {/* ชื่อ-นามสกุล */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm font-bold text-[#1e3a8a]">
                        {member.prefix?.name}{member.firstName} {member.lastName}
                      </span>
                    </td>

                    {/* หมู่บ้าน */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm text-gray-700">
                        {member.village?.name || "-"}
                      </span>
                    </td>

                    {/* ตำบล */}
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200">
                      <span className="text-sm text-gray-700">
                        {member.tambon?.name || "-"}
                      </span>
                    </td>

                    {/* ปุ่มจัดการ */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => navigate(`/facility/staff/members/edit?id=${member.id}`)}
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
        {members.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50">
            <User size={48} className="text-gray-300 mb-2" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูลประชากร
            </p>
            <p className="text-sm">
              {searchTerm
                ? "ไม่พบรายการที่ตรงกับเงื่อนไขที่ค้นหา"
                : 'คลิกปุ่ม "เพิ่มประชากรใหม่" เพื่อเริ่มใช้งาน'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {meta && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            หน้า <span className="font-bold text-[#1e3a8a]">{urlPage}</span> จาก{" "}
            {meta.totalPages}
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
              {getVisiblePages(urlPage, meta.totalPages).map(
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
              disabled={urlPage === meta.totalPages}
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

export default MemberList;
