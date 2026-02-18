import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, LayoutDashboard } from "lucide-react";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import { useAmphoeSurveyRequestSummary } from "../hooks/use-survey-request-province.js";
import FiscalYearSelectorModal from "../../assistance-request/components/FiscalYearSelectorModal.jsx";

// Calculate current fiscal year (Thai system: Oct 1 - Sep 30)
const getCurrentFiscalYear = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12

  // In Thailand, fiscal year starts on October 1st
  if (month >= 10) {
    return (currentYear + 543).toString();
  } else {
    return (currentYear + 542).toString();
  }
};

export default function AmphoeSurveyRequestReport() {
  const navigate = useNavigate();
  const location = useLocation();
  const { amphoeId } = useParams();
  const { data: fiscalYears = [] } = useFiscalYears();
  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState(null);
  const [isFiscalYearModalOpen, setIsFiscalYearModalOpen] = useState(false);
  const [reportType, setReportType] = useState("equipment"); // equipment | material

  const currentFiscalYear = useMemo(() => getCurrentFiscalYear(), []);

  // Get fiscal year and report type from navigation state or default
  useEffect(() => {
    if (location.state) {
      const { fiscalYearId, reportType: stateReportType } = location.state;
      if (fiscalYearId) setSelectedFiscalYearId(fiscalYearId);
      if (stateReportType) setReportType(stateReportType);
    }
  }, [location.state]);

  // Auto-set fiscal year if not set
  useEffect(() => {
    if (fiscalYears.length > 0 && !selectedFiscalYearId) {
      const currentFY = fiscalYears.find((fy) => fy.year === currentFiscalYear);
      if (currentFY) {
        setSelectedFiscalYearId(currentFY.id);
      }
    }
  }, [fiscalYears, currentFiscalYear, selectedFiscalYearId]);

  // Fetch amphoe summary data
  const { data: summaryResponse = {}, isLoading } = useAmphoeSurveyRequestSummary(
    { fiscalYearId: selectedFiscalYearId, amphoeId, reportType },
    { enabled: !!selectedFiscalYearId && !!amphoeId }
  );
  const facilityData = summaryResponse?.data || [];
  const amphoeName = summaryResponse?.amphoeName || "";

  const handleFiscalYearSelect = (fiscalYear) => {
    setSelectedFiscalYearId(fiscalYear.id);
    setIsFiscalYearModalOpen(false);
  };

  const handleBack = () => {
    navigate("/central/admin/reports/survey-requests", {
      state: {
        fiscalYearId: selectedFiscalYearId,
        reportType,
      },
    });
  };

  const getFiscalYearName = (id) => {
    const fiscalYear = fiscalYears.find((fy) => fy.id === id);
    return fiscalYear?.year || "";
  };

  const handleReportTypeChange = (type) => {
    setReportType(type);
  };

  const handleNavigateToFacility = (facilityId) => {
    navigate(`/central/admin/reports/survey-requests/facilities/${facilityId}`, {
      state: {
        fiscalYearId: selectedFiscalYearId,
        reportType,
        amphoeId, // Pass amphoeId to facility page
      },
    });
  };

  // Get all unique categories/materials from all facilities for table columns
  const getAllCategories = () => {
    if (facilityData.length === 0) return [];

    const allItems = new Map();
    facilityData.forEach((facility) => {
      const items = reportType === "equipment" ? facility.categories : facility.materials || [];
      items.forEach((item) => {
        if (!allItems.has(item.categoryId || item.materialId)) {
          allItems.set(item.categoryId || item.materialId, {
            id: item.categoryId || item.materialId,
            name: item.name,
          });
        }
      });
    });

    return Array.from(allItems.values());
  };

  const categoryColumns = getAllCategories();

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <LayoutDashboard className="w-8 h-8 text-[#eab308]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            รายงานความต้องการครุภัณฑ์/วัสดุ ระดับอำเภอ
          </h1>
          <p className="text-sm text-gray-500">
            {amphoeName ? `อำเภอ${amphoeName}` : "แยกตาม รพ.สต. ในอำเภอ"}
          </p>
        </div>
      </div>

      {/* Back Button */}
      <button
        onClick={handleBack}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
      >
        <ArrowLeft size={20} />
        <span className="text-sm font-medium">ย้อนกลับ</span>
      </button>

      {/* Controls Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Fiscal Year Selector */}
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

          {/* Report Type Toggle */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ประเภทที่ต้องการ
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => handleReportTypeChange("equipment")}
                className={`flex-1 p-3 border rounded-lg transition-all ${
                  reportType === "equipment"
                    ? "bg-[#1e3a8a] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                ครุภัณฑ์
              </button>
              <button
                onClick={() => handleReportTypeChange("material")}
                className={`flex-1 p-3 border rounded-lg transition-all ${
                  reportType === "material"
                    ? "bg-[#1e3a8a] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                วัสดุ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Facility Summary Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">
            สรุปรายการ: {facilityData.length} รพ.สต.
          </h3>
        </div>

        {/* Loading Overlay */}
        {isLoading && facilityData.length > 0 && (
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
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase w-16 border-r border-gray-200 sticky left-0 bg-gray-50">
                  ลำดับ
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase w-48 border-r border-gray-200 sticky left-16 bg-gray-50">
                  รพ.สต.
                </th>
                {categoryColumns.length > 0 ? (
                  categoryColumns.map((cat) => (
                    <th key={cat.id} className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase border-r border-gray-200 whitespace-nowrap">
                      {cat.name}
                    </th>
                  ))
                ) : (
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                    {reportType === "equipment" ? "ครุภัณฑ์" : "วัสดุ"}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && facilityData.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : facilityData.length > 0 ? (
                <>
                {facilityData.map((item, index) => {
                  const items = reportType === "equipment" ? item.categories : item.materials || [];
                  const itemsMap = new Map(items.map((i) => [i.categoryId || i.materialId, i.total]));

                  return (
                    <tr
                      key={item.facilityId}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-center text-sm text-gray-500 border-r border-gray-200 sticky left-0 bg-white">
                        {index + 1}
                      </td>
                      <td
                        className="px-4 py-3 text-sm border-r border-gray-200 sticky left-16 bg-white cursor-pointer hover:bg-blue-50/50"
                        onClick={() => handleNavigateToFacility(item.facilityId)}
                      >
                        <span className="text-[#1e3a8a] hover:text-blue-700 hover:underline font-medium block">
                          {item.facilityName}
                        </span>
                      </td>
                      {categoryColumns.length > 0 ? (
                        categoryColumns.map((cat) => {
                          const quantity = itemsMap.get(cat.id) || 0;
                          return (
                            <td key={cat.id} className="px-4 py-3 text-center text-sm text-gray-600 border-r border-gray-200">
                              {quantity > 0 ? (
                                <span className="px-2 py-1 bg-blue-50 text-[#1e3a8a] rounded font-medium">
                                  {quantity.toLocaleString("th-TH")}
                                </span>
                              ) : (
                                <span className="text-gray-300">0</span>
                              )}
                            </td>
                          );
                        })
                      ) : (
                        <td className="px-4 py-3 text-center text-sm text-gray-400">
                          ไม่มี{reportType === "equipment" ? "ครุภัณฑ์" : "วัสดุ"}
                        </td>
                      )}
                    </tr>
                  );
                })}
                {/* Grand Total Row */}
                <tr className="bg-[#1e3a8a] text-white font-bold">
                  <td className="px-4 py-3 text-center text-sm border-r border-gray-200" colSpan={2}>
                    รวมทั้งหมด
                  </td>
                  {categoryColumns.length > 0 ? (
                    categoryColumns.map((cat) => {
                      const catTotal = facilityData.reduce((sum, facility) => {
                        const items = reportType === "equipment" ? facility.categories : facility.materials || [];
                        const item = items.find((i) => (i.categoryId || i.materialId) === cat.id);
                        return sum + (item ? item.total : 0);
                      }, 0);
                      return (
                        <td key={cat.id} className="px-4 py-3 text-center text-sm border-r border-gray-200">
                          {catTotal > 0 ? catTotal.toLocaleString("th-TH") : "0"}
                        </td>
                      );
                    })
                  ) : (
                    <td className="px-4 py-3 text-center text-sm">
                      -
                    </td>
                  )}
                </tr>
                </>
              ) : (
                <tr>
                  <td
                    colSpan={3}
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
    </div>
  );
}
