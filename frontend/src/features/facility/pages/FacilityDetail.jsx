import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Hospital,
  Package,
  Users,
  Boxes,
  Search,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Map,
} from "lucide-react";
import { useFacility } from "../hooks/use-facility.js";
import { useEquipments } from "../../equipment/hooks/use-equipment.js";
import { useMaterialInventories } from "../../material-inventory/hooks/use-material-inventory.js";
import { useFacilityStaffs } from "../../staff/hooks/use-facility-staff.js";
import { BASE_URL } from "../../../libs/axios.js";

const TABS = [
  { value: "equipment", label: "ครุภัณฑ์", icon: Package },
  { value: "material", label: "วัสดุ", icon: Boxes },
  { value: "staff", label: "เจ้าหน้าที่", icon: Users },
  { value: "service-areas", label: "พื้นที่รับผิดชอบ", icon: Map },
];

function FacilityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tab state - from URL or default to 'equipment'
  const urlTab = searchParams.get("tab") || "equipment";
  const [activeTab, setActiveTab] = useState(urlTab);

  // Use query hook for facility data
  const { data: facility, isLoading: facilityLoading, error } = useFacility(id);

  // URL params for pagination and search
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const urlSearch = searchParams.get("search") || "";
  const limit = 10;

  // Local search state
  const [searchTerm, setSearchTerm] = useState(urlSearch);

  // Sync tab with URL
  useEffect(() => {
    setActiveTab(urlTab);
  }, [urlTab]);

  const handleTabChange = (tab) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("tab", tab);
    newParams.set("page", "1");
    newParams.delete("search");
    setSearchParams(newParams);
    setSearchTerm("");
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

  // Handle Enter key press
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Sync searchTerm when URL changes
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  const handlePageChange = (page) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // TanStack Query for each tab
  const {
    data: equipmentResponse,
    isLoading: equipmentLoading,
    error: equipmentError,
  } = useEquipments({
    facilityId: id,
    search: urlSearch,
    page: activeTab === "equipment" ? urlPage : 1,
    limit,
  });

  const {
    data: materialResponse,
    isLoading: materialLoading,
    error: materialError,
  } = useMaterialInventories({
    facilityId: id,
    search: urlSearch,
    page: activeTab === "material" ? urlPage : 1,
    limit,
  });

  const {
    data: staffResponse,
    isLoading: staffLoading,
    error: staffError,
  } = useFacilityStaffs({
    facilityId: id,
    search: urlSearch,
    page: activeTab === "staff" ? urlPage : 1,
    limit,
  });

  const equipments = equipmentResponse?.data || [];
  const equipmentPagination = equipmentResponse?.pagination;

  const materials = materialResponse?.data || [];
  const materialPagination = materialResponse?.pagination;

  const staffs = staffResponse?.data || [];
  const staffPagination = staffResponse?.pagination;

  const currentTabData = {
    equipment: {
      data: equipments,
      pagination: equipmentPagination,
      loading: equipmentLoading,
      error: equipmentError,
    },
    material: {
      data: materials,
      pagination: materialPagination,
      loading: materialLoading,
      error: materialError,
    },
    staff: {
      data: staffs,
      pagination: staffPagination,
      loading: staffLoading,
      error: staffError,
    },
  };

  const {
    data: currentData,
    pagination: currentPagination,
    loading: currentLoading,
    error: currentError,
  } = currentTabData[activeTab] || {};

  if (facilityLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
          <p className="mt-4 text-[#1e3a8a] font-semibold">
            กำลังโหลดข้อมูล...
          </p>
        </div>
      </div>
    );
  }

  if (error || !facility) {
    return (
      <div className="space-y-6 font-sans">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/central/admin/facilities")}
            className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
              <Hospital className="text-[#eab308]" size={28} />
              ข้อมูล รพ.สต.
            </h1>
            <p className="text-gray-500 mt-1 text-sm">ไม่พบข้อมูลหรือเกิดข้อผิดพลาด</p>
          </div>
        </div>

        {/* Error Message */}
        <div className="bg-red-50 border-l-4 border-red-600 text-red-800 px-6 py-4 rounded shadow-sm">
          <p className="font-bold flex items-center gap-2">⚠️ พบข้อผิดพลาด</p>
          <p className="text-sm mt-1">{error?.message || error?.toString() || "ไม่พบข้อมูล"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/central/admin/facilities")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <Hospital className="text-[#eab308]" size={28} />
            {facility.name}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">ข้อมูล รพ.สต. ทั้งหมด</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex gap-1 px-4" aria-label="Tabs">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.value}
                  onClick={() => handleTabChange(tab.value)}
                  className={`
                    flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors
                    ${
                      activeTab === tab.value
                        ? "border-[#1e3a8a] text-[#1e3a8a]"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }
                  `}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Search Bar */}
        <div className="p-4">
          <div className="relative max-w-md">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder={`ค้นหา${
                activeTab === "equipment"
                  ? "ครุภัณฑ์"
                  : activeTab === "material"
                  ? "วัสดุ"
                  : "เจ้าหน้าที่"
              }...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-10 pr-20 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
            />
            <button
              onClick={handleSearch}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1.5 bg-[#1e3a8a] text-white rounded-md text-sm font-medium hover:bg-[#172554] transition-colors"
            >
              ค้นหา
            </button>
          </div>
        </div>
      </div>

      {/* Loading */}
      {currentLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        </div>
      )}

      {/* Error */}
      {currentError && !currentLoading && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 m-4 rounded-md">
          เกิดข้อผิดพลาดในการโหลดข้อมูล
        </div>
      )}

      {/* Table Content */}
      {!currentLoading && !currentError && (
        <>
          {activeTab === "equipment" && (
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
                        รหัส / ชื่อครุภัณฑ์
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ประเภท / ยี่ห้อ
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ราคา (บาท)
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
                        สถานะ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentData.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {(currentPagination.page - 1) * limit + index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex justify-center">
                            {item.equipmentImages &&
                            item.equipmentImages.length > 0 ? (
                              <img
                                src={`${BASE_URL}${item.equipmentImages[0].url}`}
                                alt={item.name}
                                className="h-12 w-12 object-cover rounded-md border border-gray-200 shadow-sm"
                              />
                            ) : (
                              <div className="h-12 w-12 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center">
                                <ImageIcon
                                  size={20}
                                  className="text-gray-300"
                                />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-xs font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded w-fit mb-1">
                              {item.code}
                            </span>
                            <span
                              className="text-sm font-semibold text-[#1e3a8a] truncate max-w-xs"
                              title={item.name}
                            >
                              {item.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-sm text-gray-700">
                              {item.equipmentType?.name || "-"}
                            </span>
                            <span className="text-xs text-gray-500">
                              {item.brand || "-"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {item.price
                            ? parseFloat(item.price).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <EquipmentStatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {currentData.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Package size={48} className="text-gray-200 mb-3" />
                  <p className="text-sm font-medium">ไม่พบข้อมูลครุภัณฑ์</p>
                </div>
              )}
            </div>
          )}

          {/* Pagination - Equipment Tab */}
          {activeTab === "equipment" && currentPagination && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
              <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                หน้า{" "}
                <span className="font-bold text-[#1e3a8a]">
                  {currentPagination.page}
                </span>{" "}
                จาก {currentPagination.totalPages}
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                <button
                  onClick={() => handlePageChange(currentPagination.page - 1)}
                  disabled={currentPagination.page === 1}
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex items-center px-2">
                  {getVisiblePages(
                    currentPagination.page,
                    currentPagination.totalPages
                  ).map((page, index) => (
                    <span key={index} className="mx-0.5">
                      {page === "..." ? (
                        <span className="px-2 text-gray-400 text-xs">...</span>
                      ) : (
                        <button
                          onClick={() => handlePageChange(page)}
                          className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${
                            page === currentPagination.page
                              ? "bg-[#1e3a8a] text-white shadow-sm"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPagination.page + 1)}
                  disabled={
                    currentPagination.page === currentPagination.totalPages
                  }
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {activeTab === "material" && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20">
                        ลำดับ
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ชื่อวัสดุ
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        หน่วย
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ราคาต่อหน่วย
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
                        คงเหลือ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentData.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {(currentPagination.page - 1) * limit + index + 1}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="font-medium">
                            {item.material?.name || "-"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <span className="px-2.5 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded-md border border-gray-200">
                            {item.material?.unit || "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-gray-600">
                          {item.material?.price
                            ? `${new Intl.NumberFormat("th-TH").format(
                                item.material.price
                              )} บาท`
                            : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              item.quantity > 10
                                ? "bg-green-100 text-green-800 border border-green-200"
                                : item.quantity > 5
                                ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                                : item.quantity > 0
                                ? "bg-orange-100 text-orange-800 border border-orange-200"
                                : "bg-red-100 text-red-800 border border-red-200"
                            }`}
                          >
                            {item.quantity ?? 0} {item.material?.unit || ""}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {currentData.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Boxes size={48} className="text-gray-200 mb-3" />
                  <p className="text-sm font-medium">ไม่พบข้อมูลวัสดุ</p>
                </div>
              )}
            </div>
          )}

          {/* Pagination - Material Tab */}
          {activeTab === "material" && currentPagination && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
              <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                หน้า{" "}
                <span className="font-bold text-[#1e3a8a]">
                  {currentPagination.page}
                </span>{" "}
                จาก {currentPagination.totalPages}
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                <button
                  onClick={() => handlePageChange(currentPagination.page - 1)}
                  disabled={currentPagination.page === 1}
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex items-center px-2">
                  {getVisiblePages(
                    currentPagination.page,
                    currentPagination.totalPages
                  ).map((page, index) => (
                    <span key={index} className="mx-0.5">
                      {page === "..." ? (
                        <span className="px-2 text-gray-400 text-xs">...</span>
                      ) : (
                        <button
                          onClick={() => handlePageChange(page)}
                          className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${
                            page === currentPagination.page
                              ? "bg-[#1e3a8a] text-white shadow-sm"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPagination.page + 1)}
                  disabled={
                    currentPagination.page === currentPagination.totalPages
                  }
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {activeTab === "staff" && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20">
                        ลำดับ
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ชื่อผู้ใช้ / ชื่อ-สกุล
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ตำแหน่ง
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ข้อมูลติดต่อ
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32">
                        สถานะ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentData.map((user, index) => (
                      <tr
                        key={user.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {(currentPagination.page - 1) * limit + index + 1}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">
                                {user.username}
                              </span>
                              {user.roles?.includes("FACILITY_ADMIN") && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[#1e3a8a] text-white">
                                  Admin
                                </span>
                              )}
                            </div>
                            <span className="text-gray-600">
                              {user.fname} {user.lname}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {user.position?.name || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <div className="flex flex-col gap-1">
                            <div className="text-xs">{user.phone || "-"}</div>
                            <div className="text-xs">{user.email || "-"}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex flex-col items-center gap-2">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
                                user.isActive
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : "bg-red-50 text-red-700 border-red-200"
                              }`}
                            >
                              {user.isActive ? "ใช้งานปกติ" : "ปิดใช้งาน"}
                            </span>
                            {user.roles?.includes("FACILITY_ADMIN") && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                                ผู้ดูแลระบบ
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {currentData.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Users size={48} className="text-gray-200 mb-3" />
                  <p className="text-sm font-medium">ไม่พบข้อมูลเจ้าหน้าที่</p>
                </div>
              )}
            </div>
          )}

          {/* Pagination - Staff Tab */}
          {activeTab === "staff" && currentPagination && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
              <div className="text-xs text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                หน้า{" "}
                <span className="font-bold text-[#1e3a8a]">
                  {currentPagination.page}
                </span>{" "}
                จาก {currentPagination.totalPages}
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                <button
                  onClick={() => handlePageChange(currentPagination.page - 1)}
                  disabled={currentPagination.page === 1}
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex items-center px-2">
                  {getVisiblePages(
                    currentPagination.page,
                    currentPagination.totalPages
                  ).map((page, index) => (
                    <span key={index} className="mx-0.5">
                      {page === "..." ? (
                        <span className="px-2 text-gray-400 text-xs">...</span>
                      ) : (
                        <button
                          onClick={() => handlePageChange(page)}
                          className={`min-w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-all ${
                            page === currentPagination.page
                              ? "bg-[#1e3a8a] text-white shadow-sm"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPagination.page + 1)}
                  disabled={
                    currentPagination.page === currentPagination.totalPages
                  }
                  className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-600"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Service Areas Tab */}
          {activeTab === "service-areas" && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20">
                        ลำดับ
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        ตำบล
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        หมู่บ้าน
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                        อำเภอ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {facility.serviceAreas && facility.serviceAreas.length > 0 ? (
                      facility.serviceAreas.map((area, index) => (
                        <tr
                          key={area.id}
                          className="hover:bg-blue-50/30 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {area.tambon?.name || "-"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {area.village?.name
                              ? `ม.${area.village.moo} ${area.village.name}`
                              : "-"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {area.tambon?.amphoe?.name || "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-12">
                          <div className="flex flex-col items-center justify-center">
                            <Map size={48} className="text-gray-200 mb-3" />
                            <p className="text-sm font-medium text-gray-500">
                              ไม่พบข้อมูลพื้นที่รับผิดชอบ
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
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

// Equipment Status Badge Component
function EquipmentStatusBadge({ status }) {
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

export default FacilityDetail;
