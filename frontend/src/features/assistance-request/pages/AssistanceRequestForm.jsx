import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardType, User, Calendar, Package, Save, Search, X, Edit3, Building2 } from "lucide-react";
import { usePermission } from "../../../auth/hooks/use-permission.js";
import { useCreateAssistanceRequest, useUpdateAssistanceRequest } from "../hooks/use-assistance-request.js";
import { useSearchByCode } from "../hooks/use-assistance-request.js";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import Swal from "sweetalert2";

import PatientSearch from "../components/PatientSearch.jsx";
import PatientInfoBlock from "../components/PatientInfoBlock.jsx";
import FiscalYearSelectorModal from "../components/FiscalYearSelectorModal.jsx";
import EquipmentSelectorModal from "../components/EquipmentSelectorModal.jsx";
import MaterialSelectorModal from "../components/MaterialSelectorModal.jsx";
import SelectedItemsTable from "../components/SelectedItemsTable.jsx";

// Calculate current fiscal year (Thai system: Oct 1 - Sep 30)
const getCurrentFiscalYear = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12

  // In Thailand, fiscal year starts on October 1st
  // If month >= 10, fiscal year = current year + 543
  // If month < 10, fiscal year = (current year - 1) + 543
  if (month >= 10) {
    return (currentYear + 543).toString();
  } else {
    return (currentYear + 542).toString();
  }
};

// Format date in Thai
const formatThaiDate = (date) => {
  const thaiDay = date.getDate();
  const thaiMonth = date.toLocaleDateString("th-TH", { month: "long" });
  const thaiYear = date.getFullYear() + 543;
  return `${thaiDay} ${thaiMonth} ${thaiYear}`;
};

export default function AssistanceRequestForm() {
  const navigate = useNavigate();
  const { user } = usePermission();
  const { data: fiscalYears = [] } = useFiscalYears();
  const createMutation = useCreateAssistanceRequest();
  const updateMutation = useUpdateAssistanceRequest();

  const [searchCode, setSearchCode] = useState("");
  const [editModeId, setEditModeId] = useState(null); // Track if we're editing an existing request
  const [shouldSearch, setShouldSearch] = useState(false); // Control when to actually search

  // Search by code hook - only runs when shouldSearch is true
  const { isLoading: isSearching, isError, data } = useSearchByCode(
    searchCode || "",
    {
      enabled: shouldSearch && !!searchCode?.trim(),
      retry: false, // Don't retry on 404
      refetchOnWindowFocus: false,
    }
  );

  // Handle search result using useEffect
  useEffect(() => {
    if (!shouldSearch) return;

    if (data?.data) {
      const requestData = data.data;
      Swal.fire({
        icon: "success",
        title: "พบเลขที่ใบร้องขอ",
        text: `เลขที่: ${requestData.code}`,
        confirmButtonColor: "#1e3a8a",
        timer: 2000,
        timerProgressBar: true,
      });
      loadSearchedRequest(requestData);
      setShouldSearch(false);
    } else if (isError) {
      Swal.fire({
        icon: "error",
        title: "ไม่พบเลขที่ใบร้องขอ",
        text: "กรุณาตรวจสอบเลขที่ใบร้องขอและลองใหม่อีกครั้ง",
        confirmButtonColor: "#1e3a8a",
      });
      setShouldSearch(false);
    }
  }, [data, isError, shouldSearch]);

  const [formData, setFormData] = useState({
    patientId: null,
    patientData: null,
    fiscalYearId: null,
    equipmentCategories: [],
    materials: [],
  });

  // Load searched request data into form
  const loadSearchedRequest = (request) => {
    setEditModeId(request.id); // Set edit mode
    setFormData({
      patientId: request.patientId,
      patientData: request.patient,
      fiscalYearId: request.fiscalYearId,
      equipmentCategories: request.assistanceRequestEquipmentCategories.map((item) => ({
        id: item.id, // Store the junction table ID for updating/deleting
        assignmentId: item.assignmentId, // Assignment ID for modal filtering
        code: item.equipmentCategory.code, // Equipment category code
        equipmentCategoryId: item.equipmentCategory.id,
        name: item.equipmentCategory.name,
        unit: item.equipmentCategory.unit,
        quantity: item.quantity,
      })),
      materials: request.assistanceRequestMaterials.map((item) => ({
        id: item.id, // Store the junction table ID for updating/deleting
        assignmentId: item.assignmentId, // Assignment ID for modal filtering
        materialId: item.material.id,
        name: item.material.name,
        unit: item.material.unit,
        quantity: item.quantity,
      })),
    });
    setShouldSearch(false);
  };

  // Current fiscal year and Thai date
  const currentFiscalYear = useMemo(() => getCurrentFiscalYear(), []);
  const todayThaiDate = useMemo(() => formatThaiDate(new Date()), []);

  // Auto-set fiscal year on mount
  useEffect(() => {
    if (fiscalYears.length > 0 && !formData.fiscalYearId) {
      // Find fiscal year that matches current fiscal year
      const currentFY = fiscalYears.find((fy) => fy.year === currentFiscalYear);
      if (currentFY) {
        setFormData((prev) => ({
          ...prev,
          fiscalYearId: currentFY.id,
        }));
      }
    }
  }, [fiscalYears, currentFiscalYear]);

  const [uiState, setUiState] = useState({
    patientModalOpen: false,
    fiscalYearModalOpen: false,
    equipmentModalOpen: false,
    materialModalOpen: false,
  });

  // Handle search by code
  const handleSearchByCode = async () => {
    // Trim and validate search code
    const trimmedCode = searchCode?.trim() || "";
    if (!trimmedCode) {
      await Swal.fire({
        icon: "warning",
        title: "กรุณากรอกเลขที่ใบร้องขอ",
        text: "กรุณาระบุเลขที่ใบร้องขอก่อนค้นหา",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    // Update searchCode with trimmed value to remove whitespace
    setSearchCode(trimmedCode);

    // Trigger search
    setShouldSearch(true);
  };

  // Reset form
  const handleResetForm = () => {
    setEditModeId(null);
    setFormData({
      patientId: null,
      patientData: null,
      fiscalYearId: null,
      equipmentCategories: [],
      materials: [],
    });
    setSearchCode("");
    setShouldSearch(false);
  };

  // Handle patient selection
  const handlePatientSelect = (patient) => {
    setFormData((prev) => ({
      ...prev,
      patientId: patient.id,
      patientData: patient,
    }));
    setUiState((prev) => ({ ...prev, patientModalOpen: false }));
  };

  // Handle fiscal year selection
  const handleFiscalYearSelect = (fiscalYear) => {
    setFormData((prev) => ({
      ...prev,
      fiscalYearId: fiscalYear.id,
      // Clear equipment and materials when fiscal year changes
      equipmentCategories: [],
      materials: [],
    }));
    setUiState((prev) => ({ ...prev, fiscalYearModalOpen: false }));
  };

  // Handle equipment selection from modal
  const handleEquipmentSelect = (selectedAssignments) => {
    const newEquipment = selectedAssignments.map((assignment) => ({
      assignmentId: assignment.id,
      equipmentCategoryId: assignment.equipmentCategoryId,
      code: assignment.equipmentCategory.code,
      name: assignment.equipmentCategory.name,
      unit: assignment.equipmentCategory.unit,
      quantity: 1, // Default quantity
    }));

    setFormData((prev) => ({
      ...prev,
      equipmentCategories: newEquipment,
    }));
  };

  // Handle material selection from modal
  const handleMaterialSelect = (selectedAssignments) => {
    const newMaterials = selectedAssignments.map((assignment) => ({
      assignmentId: assignment.id,
      materialId: assignment.materialId,
      name: assignment.material.name,
      unit: assignment.material.unit,
      quantity: 1, // Default quantity
    }));

    setFormData((prev) => ({
      ...prev,
      materials: newMaterials,
    }));
  };

  // Edit quantity
  const handleEditQuantity = (type, index, newQuantity) => {
    setFormData((prev) => {
      const newArray =
        type === "equipment" ? [...prev.equipmentCategories] : [...prev.materials];
      newArray[index].quantity = newQuantity;

      return {
        ...prev,
        [type === "equipment" ? "equipmentCategories" : "materials"]: newArray,
      };
    });
  };

  // Delete item
  const handleDeleteItem = (type, index) => {
    setFormData((prev) => {
      const newArray =
        type === "equipment" ? [...prev.equipmentCategories] : [...prev.materials];
      newArray.splice(index, 1);

      return {
        ...prev,
        [type === "equipment" ? "equipmentCategories" : "materials"]: newArray,
      };
    });
  };

  // Submit form
  const handleSubmit = async () => {
    // Validation
    if (!formData.patientId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกผู้ป่วย",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }
    if (!formData.fiscalYearId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกปีงบประมาณ",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }
    if (
      formData.equipmentCategories.length === 0 &&
      formData.materials.length === 0
    ) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกครุภัณฑ์หรือวัสดุอย่างน้อย 1 รายการ",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    // Confirm
    const result = await Swal.fire({
      title: editModeId ? "ยืนยันการแก้ไข?" : "ยืนยันการบันทึก?",
      text: editModeId
        ? "กรุณาตรวจสอบข้อมูลให้ครบถ้วนก่อนยืนยันการแก้ไข"
        : "กรุณาตรวจสอบข้อมูลให้ครบถ้วนก่อนยืนยัน",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#1e3a8a",
    });

    if (!result.isConfirmed) return;

    // Prepare payload
    const payload = {
      patientId: formData.patientId,
      fiscalYearId: formData.fiscalYearId,
      equipmentCategories: formData.equipmentCategories.map((cat) => ({
        assignmentId: cat.assignmentId,
        quantity: cat.quantity,
      })),
      materials: formData.materials.map((mat) => ({
        assignmentId: mat.assignmentId,
        quantity: mat.quantity,
      })),
    };

    if (editModeId) {
      // Update existing request
      updateMutation.mutate(
        { id: editModeId, data: payload },
        {
          onSuccess: (data) => {
            Swal.fire({
              icon: "success",
              title: "แก้ไขคำขอสำเร็จ",
              text: `เลขที่: ${data.code}`,
              confirmButtonColor: "#1e3a8a",
              timer: 2000,
              timerProgressBar: true,
            });
            setTimeout(() => navigate("/facility/staff/survey-requests"), 1500);
          },
          onError: (err) => {
            Swal.fire({
              icon: "error",
              title: "ไม่สามารถแก้ไขได้",
              text: err.response?.data?.message || err.message || "เกิดข้อผิดพลาด",
              confirmButtonColor: "#1e3a8a",
            });
          },
        }
      );
    } else {
      // Create new request
      createMutation.mutate(payload, {
        onSuccess: (data) => {
          Swal.fire({
            icon: "success",
            title: "บันทึกคำขอสำเร็จ",
            text: `เลขที่: ${data.code}`,
            confirmButtonColor: "#1e3a8a",
            timer: 2000,
            timerProgressBar: true,
          });
          setTimeout(() => navigate("/facility/staff/survey-requests"), 1500);
        },
        onError: (err) => {
          Swal.fire({
            icon: "error",
            title: "ไม่สามารถบันทึกได้",
            text: err.response?.data?.message || err.message || "เกิดข้อผิดพลาด",
            confirmButtonColor: "#1e3a8a",
          });
        },
      });
    }
  };

  // Get facility name
  const facilityName = user?.facility?.name || "รพ.สต.";

  return (
    <div className="space-y-6 font-sans pb-8">
      {/* Header Section */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <ClipboardType className="w-8 h-8 text-[#eab308]" />
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a8a]">
              แบบฟอร์มร้องขอครุภัณฑ์/วัสดุ
            </h1>
            <p className="text-sm text-gray-500">
              สำหรับผู้ป่วยและผู้พิการ
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Building2 className="w-4 h-4" />
          <span className="font-medium">{facilityName}</span>
        </div>
      </div>

      <main className="max-w-screen-2xl">
        <div className="bg-white rounded-lg shadow p-6 md:p-8 space-y-6">
          {/* Search by Code Section */}
          <section className="bg-linear-to-r from-[#1e3a8a]/5 to-blue-50 border-l-4 border-[#1e3a8a] rounded-r-lg p-4">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-[#1e3a8a]" />
              <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                ค้นหาเลขที่ใบร้องขอ:
              </label>
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearchByCode();
                    }
                  }}
                  className="flex-1 font-mono text-base px-4 py-2 bg-white border-2 border-[#1e3a8a]/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30 focus:border-[#1e3a8a] transition-all"
                  placeholder="เช่น 0546300168"
                  disabled={isSearching}
                />
                <button
                  onClick={handleSearchByCode}
                  disabled={isSearching || !searchCode.trim()}
                  className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  {isSearching ? "ค้นหา..." : "ค้นหา"}
                </button>
                {(searchCode || editModeId) && (
                  <button
                    onClick={handleResetForm}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    ล้าง
                  </button>
                )}
              </div>
            </div>
            {editModeId && (
              <div className="mt-2 flex items-center gap-2 text-sm">
                <Edit3 className="w-4 h-4 text-orange-600" />
                <span className="text-orange-600 font-medium">
                  โหมดแก้ไข: การบันทึกจะอัปเดตใบร้องขอเดิม
                </span>
              </div>
            )}
          </section>

          {/* Section 1: Patient Search */}
          <section>
            <div className="flex items-center gap-3 pb-3 border-b border-gray-200 mb-4">
              <User className="w-7 h-7 text-[#eab308]" />
              <div>
                <h2 className="text-xl font-bold text-[#1e3a8a]">
                  ข้อมูลผู้ป่วย
                </h2>
                <p className="text-sm text-gray-500">
                  ค้นหาผู้ป่วยจากฐานข้อมูลการสำรวจ
                </p>
              </div>
            </div>

            {!formData.patientData ? (
              <PatientSearch
                isOpen={uiState.patientModalOpen}
                onClose={() =>
                  setUiState((prev) => ({ ...prev, patientModalOpen: false }))
                }
                onSelect={handlePatientSelect}
                onOpenClick={() =>
                  setUiState((prev) => ({ ...prev, patientModalOpen: true }))
                }
              />
            ) : (
              <PatientInfoBlock
                patient={formData.patientData}
                onChangeClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    patientId: null,
                    patientData: null,
                  }))
                }
              />
            )}
          </section>

          {/* Section 2: Fiscal Year */}
          <section>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-7 h-7 text-[#eab308]" />
                <div>
                  <h2 className="text-xl font-bold text-[#1e3a8a]">
                    ปีงบประมาณ
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">วันที่ปัจจุบัน</p>
                <p className="text-sm font-semibold text-[#1e3a8a]">{todayThaiDate}</p>
              </div>
            </div>

            <div
              onClick={() =>
                setUiState((prev) => ({ ...prev, fiscalYearModalOpen: true }))
              }
              className={`
                relative flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all
                ${
                  formData.fiscalYearId
                    ? "bg-blue-50 border-[#1e3a8a]"
                    : "bg-white border-gray-300 hover:border-[#1e3a8a]"
                }
              `}
            >
              <div
                className={`
                w-12 h-12 rounded-full flex items-center justify-center
                ${
                  formData.fiscalYearId ? "bg-[#1e3a8a]" : "bg-gray-200"
                } transition-colors
              `}
              >
                <Calendar
                  className={`w-6 h-6 ${
                    formData.fiscalYearId ? "text-white" : "text-gray-500"
                  }`}
                />
              </div>
              <div>
                <p className="text-sm text-gray-600">ปีงบประมาณที่เลือก</p>
                <p
                  className={`font-bold ${
                    formData.fiscalYearId ? "text-[#1e3a8a]" : "text-gray-400"
                  }`}
                >
                  {formData.fiscalYearId
                    ? fiscalYears.find((f) => f.id === formData.fiscalYearId)
                        ?.year || "-"
                    : "คลิกเพื่อเลือกปีงบประมาณ"}
                </p>
              </div>
            </div>
          </section>

          {/* Section 3: Equipment */}
          <section>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <div className="flex items-center gap-3">
                <Package className="w-7 h-7 text-[#eab308]" />
                <h2 className="text-xl font-bold text-[#1e3a8a]">
                  ครุภัณฑ์ที่ต้องการร้องขอ
                </h2>
              </div>
              <button
                onClick={() =>
                  setUiState((prev) => ({ ...prev, equipmentModalOpen: true }))
                }
                disabled={!formData.fiscalYearId}
                className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                + เพิ่มครุภัณฑ์
              </button>
            </div>

            <SelectedItemsTable
              items={formData.equipmentCategories}
              type="equipment"
              onEdit={(index, qty) => handleEditQuantity("equipment", index, qty)}
              onDelete={(index) => handleDeleteItem("equipment", index)}
            />
          </section>

          {/* Section 4: Materials */}
          <section>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <div className="flex items-center gap-3">
                <Package className="w-7 h-7 text-[#eab308]" />
                <h2 className="text-xl font-bold text-[#1e3a8a]">
                  วัสดุที่ต้องการร้องขอ
                </h2>
              </div>
              <button
                onClick={() =>
                  setUiState((prev) => ({ ...prev, materialModalOpen: true }))
                }
                disabled={!formData.fiscalYearId}
                className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                + เพิ่มวัสดุ
              </button>
            </div>

            <SelectedItemsTable
              items={formData.materials}
              type="material"
              onEdit={(index, qty) => handleEditQuantity("material", index, qty)}
              onDelete={(index) => handleDeleteItem("material", index)}
            />
          </section>

          {/* Footer */}
          <section className="pt-6 border-t border-dashed border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-600">
                <p className="font-medium">ผู้รับเรื่อง:</p>
                <p className="text-lg font-bold text-[#1e3a8a] whitespace-nowrap">
                  {user?.prefix?.name}{user?.fname} {user?.lname}
                </p>
              </div>

              <button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all shadow-lg disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                {createMutation.isPending || updateMutation.isPending
                  ? "กำลังบันทึก..."
                  : editModeId
                  ? "บันทึกการแก้ไข"
                  : "บันทึกคำขอ"}
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Modals */}
      <FiscalYearSelectorModal
        isOpen={uiState.fiscalYearModalOpen}
        onClose={() =>
          setUiState((prev) => ({ ...prev, fiscalYearModalOpen: false }))
        }
        onSelect={handleFiscalYearSelect}
        selectedId={formData.fiscalYearId}
      />

      <EquipmentSelectorModal
        isOpen={uiState.equipmentModalOpen}
        onClose={() =>
          setUiState((prev) => ({ ...prev, equipmentModalOpen: false }))
        }
        onConfirm={handleEquipmentSelect}
        fiscalYearId={formData.fiscalYearId}
        selectedAssignmentIds={formData.equipmentCategories.map(
          (e) => e.assignmentId
        )}
      />

      <MaterialSelectorModal
        isOpen={uiState.materialModalOpen}
        onClose={() =>
          setUiState((prev) => ({ ...prev, materialModalOpen: false }))
        }
        onConfirm={handleMaterialSelect}
        fiscalYearId={formData.fiscalYearId}
        selectedAssignmentIds={formData.materials.map((m) => m.assignmentId)}
      />
    </div>
  );
}
