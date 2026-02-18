import { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  Building2,
  LayoutDashboard,
  Printer,
} from "lucide-react";
import { usePermission } from "../../../auth/hooks/use-permission.js";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import { useSurveyRequestSummary } from "../hooks/use-survey-request.js";
import FiscalYearSelectorModal from "../../assistance-request/components/FiscalYearSelectorModal.jsx";
import EquipmentCategoryDetailModal from "../components/EquipmentCategoryDetailModal.jsx";
import MaterialDetailModal from "../components/MaterialDetailModal.jsx";
import Swal from "sweetalert2";
import {
  exportSurveyRequestEquipmentPdf,
  exportSurveyRequestMaterialsPdf,
  downloadPdf,
} from "../services/survey-request-api.js";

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

export default function SurveyRequestReport() {
  const { user } = usePermission();
  const { data: fiscalYears = [] } = useFiscalYears();

  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState(null);
  const [isFiscalYearModalOpen, setIsFiscalYearModalOpen] = useState(false);
  const [detailModalState, setDetailModalState] = useState({
    isOpen: false,
    equipmentCategoryId: null,
    equipmentCategoryName: null,
  });
  const [materialDetailModalState, setMaterialDetailModalState] = useState({
    isOpen: false,
    materialId: null,
    materialName: null,
  });

  const currentFiscalYear = useMemo(() => getCurrentFiscalYear(), []);

  // Auto-set fiscal year on mount
  useEffect(() => {
    if (fiscalYears.length > 0 && !selectedFiscalYearId) {
      // Find fiscal year that matches current fiscal year
      const currentFY = fiscalYears.find((fy) => fy.year === currentFiscalYear);
      if (currentFY) {
        setSelectedFiscalYearId(currentFY.id);
      }
    }
  }, [fiscalYears, currentFiscalYear]);

  // Fetch summary data
  const { data: summaryResponse = {}, isLoading } = useSurveyRequestSummary(
    { fiscalYearId: selectedFiscalYearId },
    { enabled: !!selectedFiscalYearId }
  );
  const equipmentData = summaryResponse?.equipmentData || [];
  const materialData = summaryResponse?.materialData || [];

  const facilityName = user?.facility?.name || "รพ.สต.";

  const handleFiscalYearSelect = (fiscalYear) => {
    setSelectedFiscalYearId(fiscalYear.id);
    setIsFiscalYearModalOpen(false);
  };

  const handleQuantityClick = (item) => {
    setDetailModalState({
      isOpen: true,
      equipmentCategoryId: item.equipmentCategoryId,
      equipmentCategoryName: item.equipmentCategory?.name,
    });
  };

  const handleMaterialQuantityClick = (item) => {
    setMaterialDetailModalState({
      isOpen: true,
      materialId: item.materialId,
      materialName: item.material?.name,
    });
  };

  const getFiscalYearName = (id) => {
    const fiscalYear = fiscalYears.find((fy) => fy.id === id);
    return fiscalYear?.year || "";
  };

  const handleExportEquipmentPDF = async () => {
    if (!selectedFiscalYearId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกปีงบประมาณก่อน",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    try {
      Swal.fire({
        icon: "info",
        title: "กำลังสร้าง PDF ครุภัณฑ์...",
        timer: 2000,
        timerProgressBar: true,
        didOpen: () => Swal.showLoading(),
      });

      const params = { fiscalYearId: selectedFiscalYearId };
      const pdfBlob = await exportSurveyRequestEquipmentPdf(params);
      const filename = `survey-equipment-${getFiscalYearName(selectedFiscalYearId)}.pdf`;

      downloadPdf(pdfBlob, filename);
      Swal.fire({
        icon: "success",
        title: "ดาวน์โหลด PDF ครุภัณฑ์สำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Export Equipment PDF error:", error);
      Swal.fire({
        icon: "error",
        title: "ไม่สามารถสร้าง PDF ครุภัณฑ์ได้",
        confirmButtonColor: "#1e3a8a",
      });
    }
  };

  const handleExportMaterialPDF = async () => {
    if (!selectedFiscalYearId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกปีงบประมาณก่อน",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    try {
      Swal.fire({
        icon: "info",
        title: "กำลังสร้าง PDF วัสดุ...",
        timer: 2000,
        timerProgressBar: true,
        didOpen: () => Swal.showLoading(),
      });

      const params = { fiscalYearId: selectedFiscalYearId };
      const pdfBlob = await exportSurveyRequestMaterialsPdf(params);
      const filename = `survey-materials-${getFiscalYearName(selectedFiscalYearId)}.pdf`;

      downloadPdf(pdfBlob, filename);
      Swal.fire({
        icon: "success",
        title: "ดาวน์โหลด PDF วัสดุสำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Export Material PDF error:", error);
      Swal.fire({
        icon: "error",
        title: "ไม่สามารถสร้าง PDF วัสดุได้",
        confirmButtonColor: "#1e3a8a",
      });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <LayoutDashboard className="w-8 h-8 text-[#eab308]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            แบบสำรวจความต้องการอุปกรณ์เครื่องช่วยเหลือความพิการ
          </h1>
          <p className="text-sm text-gray-500">
            รายการครุภัณฑ์ที่ต้องการส่งไปยัง อบจ
          </p>
        </div>
      </div>

      {/* Section 1: Facility & Fiscal Year */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Facility Display */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              รพ.สต.
            </label>
            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-[#1e3a8a] rounded-lg">
              <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {facilityName}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.facility?.amphoe?.name || ''}
                </p>
              </div>
            </div>
          </div>

          {/* Fiscal Year Selection */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ปีงบประมาณ
            </label>
            <div
              onClick={() => setIsFiscalYearModalOpen(true)}
              className="relative flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] bg-blue-50 border-[#1e3a8a]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedFiscalYearId ? getFiscalYearName(selectedFiscalYearId) : "เลือกปีงบประมาณ"}
                  </p>
                  <p className="text-xs text-gray-500">ปีงบประมาณ</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Equipment Summary Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายการครุภัณฑ์ที่ต้องการ</h3>
          <button
            onClick={handleExportEquipmentPDF}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!selectedFiscalYearId}
          >
            <Printer className="w-4 h-4" />
            พิมพ์รายงาน
          </button>
        </div>

        {/* Loading overlay */}
        {isLoading && equipmentData.length > 0 && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                กำลังโหลด...
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase w-20 border-r border-gray-200">
                  ลำดับ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  รายการครุภัณฑ์
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  หน่วย
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase">
                  จำนวน
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && equipmentData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : equipmentData.length > 0 ? (
                equipmentData.map((item, index) => (
                  <tr
                    key={item.equipmentCategoryId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                      {item.equipmentCategory?.name || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-center border-r border-gray-200">
                      {item.equipmentCategory?.unit || "-"}
                    </td>
                    <td
                      className="px-6 py-4 text-center cursor-pointer hover:bg-blue-50"
                      onClick={() => item.totalQuantity > 0 && handleQuantityClick(item)}
                    >
                      {item.totalQuantity > 0 ? (
                        <span className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium">
                          {item.totalQuantity}
                        </span>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    {selectedFiscalYearId
                      ? "ไม่พบข้อมูล"
                      : "กรุณาเลือกปีงบประมาณ"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Materials Summary Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
          <h3 className="font-bold text-gray-700">รายการวัสดุที่ต้องการ</h3>
          <button
            onClick={handleExportMaterialPDF}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!selectedFiscalYearId}
          >
            <Printer className="w-4 h-4" />
            พิมพ์รายงาน
          </button>
        </div>

        {/* Loading overlay */}
        {isLoading && materialData.length > 0 && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                กำลังโหลด...
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase w-20 border-r border-gray-200">
                  ลำดับ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  รายการวัสดุ
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  หน่วย
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase">
                  จำนวน
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && materialData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : materialData.length > 0 ? (
                materialData.map((item, index) => (
                  <tr
                    key={item.materialId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                      {item.material?.name || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-center border-r border-gray-200">
                      {item.material?.unit || "-"}
                    </td>
                    <td
                      className="px-6 py-4 text-center cursor-pointer hover:bg-blue-50"
                      onClick={() => item.totalQuantity > 0 && handleMaterialQuantityClick(item)}
                    >
                      {item.totalQuantity > 0 ? (
                        <span className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium">
                          {item.totalQuantity}
                        </span>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    {selectedFiscalYearId
                      ? "ไม่พบข้อมูล"
                      : "กรุณาเลือกปีงบประมาณ"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fiscal Year Selector Modal */}
      <FiscalYearSelectorModal
        isOpen={isFiscalYearModalOpen}
        onClose={() => setIsFiscalYearModalOpen(false)}
        onSelect={handleFiscalYearSelect}
        selectedId={selectedFiscalYearId}
      />

      {/* Equipment Category Detail Modal */}
      <EquipmentCategoryDetailModal
        isOpen={detailModalState.isOpen}
        onClose={() => setDetailModalState((prev) => ({ ...prev, isOpen: false }))}
        fiscalYearId={selectedFiscalYearId}
        equipmentCategoryId={detailModalState.equipmentCategoryId}
        equipmentCategoryName={detailModalState.equipmentCategoryName}
      />

      {/* Material Detail Modal */}
      <MaterialDetailModal
        isOpen={materialDetailModalState.isOpen}
        onClose={() => setMaterialDetailModalState((prev) => ({ ...prev, isOpen: false }))}
        fiscalYearId={selectedFiscalYearId}
        materialId={materialDetailModalState.materialId}
        materialName={materialDetailModalState.materialName}
      />
    </div>
  );
}
