import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Building2,
  MapPin,
  Home,
  Plus,
  Save,
  Edit2,
  Trash2,
  XCircle,
  Map,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useServiceAreas, useCreateServiceArea, useUpdateServiceArea, useDeleteServiceArea } from "../hooks/use-service-area.js";
import { useTambons } from "../../../hooks/use-tambon.js";
import { useVillages } from "../../../hooks/use-village.js";
import { usePermission } from "../../../auth/hooks/use-permission.js";
import TambonSelectorModal from "../../../components/TambonSelectorModal.jsx";
import VillageSelectorModal from "../../../components/VillageSelectorModal.jsx";
import Swal from "sweetalert2";
import { confirmDanger } from "../../../libs/sweetalert.js";

export default function ServiceAreaManager() {
  const { user, isLoading: authLoading } = usePermission();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL params for pagination
  const urlPage = parseInt(searchParams.get("page") || "1", 10);
  const limit = 20;

  // Initialize default page in URL on first load
  useEffect(() => {
    if (!searchParams.get("page")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("page", "1");
      setSearchParams(newParams);
    }
  }, []);

  // State สำหรับ Form
  const [formData, setFormData] = useState({
    tambonId: null, // Changed to null/number instead of string
    villageId: null, // Changed to null/number instead of string
  });

  const { data: serviceAreasData, isLoading } = useServiceAreas({
    facilityId: user?.facilityId,
    page: urlPage,
    limit,
  });
  const serviceAreas = serviceAreasData?.data || [];
  const pagination = serviceAreasData?.pagination || null;

  // Get tambons for user's facility's amphoe
  const { data: tambons = [], isLoading: tambonsLoading } = useTambons(user?.facility?.amphoe?.id);

  // Get villages for selected tambon
  const { data: villages = [] } = useVillages({
    tambonId: formData.tambonId,
    limit: 1000,
  });

  // State สำหรับเช็คว่ากำลังแก้ไขอยู่หรือไม่
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // State สำหรับ Modal Selectors
  const [isTambonModalOpen, setIsTambonModalOpen] = useState(false);
  const [isVillageModalOpen, setIsVillageModalOpen] = useState(false);

  // Mutations
  const createMutation = useCreateServiceArea({
    onSuccess: () => {
      resetForm();
    },
  });

  const updateMutation = useUpdateServiceArea({
    onSuccess: () => {
      resetForm();
    },
  });

  const deleteMutation = useDeleteServiceArea();

  // Current facility info
  const currentFacility = {
    name: user?.facility?.name || "รพ.สต.",
    code: user?.facility?.id || "-",
    district: user?.facility?.amphoe?.name || "-",
  };

  // --- Functions ---

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.tambonId || !formData.villageId) {
      Swal.fire({ icon: "error", title: "กรุณาระบุตำบลและหมู่บ้าน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    if (isEditing) {
      // Update
      updateMutation.mutate({
        id: editId,
        data: {
          facilityId: user?.facilityId,
          tambonId: formData.tambonId, // Already a number
          villageId: formData.villageId, // Already a number
        },
      });
    } else {
      // Create
      createMutation.mutate({
        facilityId: user?.facilityId,
        tambonId: formData.tambonId, // Already a number
        villageId: formData.villageId, // Already a number
      });
    }
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      tambonId: item.tambonId || null,
      villageId: item.villageId || null,
    });

    // Scroll ไปบนสุด
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const result = await confirmDanger(
      "ยืนยันการลบพื้นที่ให้บริการ?",
      "ข้อมูลที่ลบไปแล้วจะไม่สามารถกู้คืนได้"
    );
    if (result.isConfirmed) {
      deleteMutation.mutate(id, {
        onSuccess: () => {
          // เคลียร์ form ถ้าลบรายการที่กำลังแก้ไขอยู่
          if (isEditing && editId === id) {
            resetForm();
          }
        },
      });
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({
      tambonId: null,
      villageId: null,
    });
  };

  // Get display names
  const getTambonName = (id) => tambons.find((t) => t.id === Number(id))?.name || "";
  const getVillageName = (id) => {
    const village = villages.find((v) => v.id === Number(id));
    return village ? `หมู่ ${village.moo} ${village.name}` : "";
  };

  // Reset village when tambon changes
  const handleTambonSelect = (tambon) => {
    setFormData((prev) => ({
      ...prev,
      tambonId: tambon.id, // Store as number
      villageId: null, // Clear village when tambon changes
    }));
  };

  const handleVillageSelect = (village) => {
    setFormData((prev) => ({
      ...prev,
      villageId: village.id, // Store as number
    }));
  };

  const handlePageChange = (page) => {
    // Sync with URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", page.toString());
    setSearchParams(newParams);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Show loading if user data is not loaded yet
  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="ml-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูลผู้ใช้...</p>
      </div>
    );
  }

  if (isLoading || tambonsLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="ml-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header Title */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <Map className="w-8 h-8 text-[#1e3a8a]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">จัดการพื้นที่ให้บริการ</h1>
          <p className="text-sm text-gray-500">
            กำหนดขอบเขตที่รับผิดชอบ
          </p>
        </div>
      </div>

      {/* --- ส่วนที่ 1: แสดงข้อมูล รพ.สต. (Read Only) --- */}
      <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-[#1e3a8a] flex items-center justify-between bg-linear-to-r from-blue-50 to-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1e3a8a]/10 rounded-full flex items-center justify-center text-[#1e3a8a]">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1e3a8a] uppercase tracking-wider">
              หน่วยงานที่เลือก
            </label>
            <h2 className="text-xl font-bold text-gray-900">{currentFacility.name}</h2>
            <p className="text-sm text-gray-500">
              อำเภอ: {currentFacility.district}
            </p>
          </div>
        </div>
        <div className="hidden sm:block text-right">
          <div className="text-3xl font-bold text-[#1e3a8a]">{serviceAreas.length}</div>
          <div className="text-sm text-gray-500">หมู่บ้านในความดูแล</div>
        </div>
      </div>

      {/* --- ส่วนที่ 2: ฟอร์มเพิ่ม/แก้ไข พื้นที่ --- */}
      <div
        className={`
          p-6 rounded-lg shadow-md border transition-all duration-300
          ${
            isEditing
              ? "bg-orange-50 border-orange-200"
              : "bg-white border-gray-200"
          }
        `}
      >
        <div className="flex items-center gap-2 mb-4">
          {isEditing ? (
            <Edit2 className="w-5 h-5 text-orange-500" />
          ) : (
            <Plus className="w-5 h-5 text-[#1e3a8a]" />
          )}
          <h3
            className={`font-bold ${
              isEditing ? "text-orange-700" : "text-gray-700"
            }`}
          >
            {isEditing ? "แก้ไขพื้นที่ให้บริการ" : "เพิ่มพื้นที่ให้บริการใหม่"}
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
          {/* Input 1: ตำบล */}
          <div className="w-full md:w-1/3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ตำบล <span className="text-red-500">*</span>
            </label>

            {/* Trigger Button */}
            <div
              onClick={() => setIsTambonModalOpen(true)}
              className={`
                relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] group
                ${formData.tambonId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
              `}
            >
              {formData.tambonId ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {getTambonName(formData.tambonId)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-gray-400">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <span>คลิกเพื่อเลือกตำบล...</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {formData.tambonId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData((prev) => ({ ...prev, tambonId: "", villageId: "" }));
                    }}
                    className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                    title="ล้างข้อมูล"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {!formData.tambonId && (
                  <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                    ค้นหา
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Input 2: หมู่บ้าน */}
          <div className="w-full md:w-1/3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              หมู่บ้าน <span className="text-red-500">*</span>
            </label>

            {/* Trigger Button */}
            <div
              onClick={() => {
                if (!formData.tambonId) {
                  Swal.fire({ icon: "error", title: "กรุณาเลือกตำบลก่อน", confirmButtonColor: "#1e3a8a" });
                  return;
                }
                setIsVillageModalOpen(true);
              }}
              className={`
                relative flex items-center justify-between w-full p-3 border rounded-lg transition-all hover:border-[#1e3a8a] group
                ${formData.villageId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
                ${!formData.tambonId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {formData.villageId ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {getVillageName(formData.villageId)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-gray-400">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <Home className="w-5 h-5" />
                  </div>
                  <span>{!formData.tambonId ? "เลือกตำบลก่อน" : "คลิกเพื่อเลือกหมู่บ้าน..."}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {formData.villageId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData((prev) => ({ ...prev, villageId: null }));
                    }}
                    className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                    title="ล้างข้อมูล"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {!formData.villageId && formData.tambonId && (
                  <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                    ค้นหา
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                <XCircle className="w-4 h-4" />
                ยกเลิก
              </button>
            )}

            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className={`
                flex-1 md:flex-none px-6 py-2.5 rounded-lg text-white font-medium flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed
                ${
                  isEditing
                    ? "bg-orange-500 hover:bg-orange-600 focus:ring-orange-300"
                    : "bg-[#1e3a8a] hover:bg-[#172554] focus:ring-[#1e3a8a]/50"
                }
              `}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                "กำลังบันทึก..."
              ) : isEditing ? (
                <>
                  <Save className="w-4 h-4" />
                  บันทึกแก้ไข
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  เพิ่มข้อมูล
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* --- ส่วนที่ 3: ตารางแสดงข้อมูล (Data Grid) --- */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#1e3a8a] overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-bold text-gray-700">
            รายการพื้นที่ให้บริการ
            {pagination && (
              <span className="ml-2 text-sm text-gray-500 font-normal">
                (หน้า {urlPage}/{pagination.totalPages}, ทั้งหมด {pagination.total} รายการ)
              </span>
            )}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20">
                  ลำดับ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  ชื่อ รพ.สต.
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  ตำบล
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                  หมู่บ้าน
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {serviceAreas.length > 0 ? (
                serviceAreas.map((item, index) => {
                  const isCurrentEditing = editId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-blue-50/30 transition-colors ${
                        isCurrentEditing ? "bg-orange-50/50" : ""
                      }`}
                    >
                      {/* ลำดับ */}
                      <td className="px-6 py-4 text-center text-sm text-gray-500">
                        {(urlPage - 1) * limit + index + 1}
                      </td>

                      {/* ชื่อ รพ.สต. */}
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          {item.facility?.name || "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.tambon?.name || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4 text-[#1e3a8a]/50" />
                          {item.village
                            ? `หมู่ ${item.village.moo} ${item.village.name}`
                            : "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEditClick(item)}
                            className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors shadow-sm"
                            title="แก้ไข"
                            disabled={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors shadow-sm"
                            title="ลบ"
                            disabled={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    ยังไม่มีข้อมูลพื้นที่ให้บริการ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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

      {/* Tambon Selector Modal */}
      <TambonSelectorModal
        isOpen={isTambonModalOpen}
        onClose={() => setIsTambonModalOpen(false)}
        onSelect={handleTambonSelect}
        selectedId={formData.tambonId || null} // Already a number
        tambons={tambons}
      />

      {/* Village Selector Modal */}
      <VillageSelectorModal
        isOpen={isVillageModalOpen}
        onClose={() => setIsVillageModalOpen(false)}
        onSelect={handleVillageSelect}
        selectedId={formData.villageId ? parseInt(formData.villageId) : null}
        villages={villages}
        tambonId={formData.tambonId || null} // Already a number
      />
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
