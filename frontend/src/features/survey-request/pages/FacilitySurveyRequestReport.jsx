import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, LayoutDashboard, User, Package } from "lucide-react";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import { useFacilitySurveyRequestSummary } from "../hooks/use-survey-request-province.js";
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

export default function FacilitySurveyRequestReport() {
  const navigate = useNavigate();
  const location = useLocation();
  const { facilityId } = useParams();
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

  // Fetch facility survey request data
  const { data: responseData = {}, isLoading } = useFacilitySurveyRequestSummary(
    { fiscalYearId: selectedFiscalYearId, facilityId, reportType },
    { enabled: !!selectedFiscalYearId && !!facilityId }
  );
  const requestData = responseData?.data || [];
  const facilityName = responseData?.facilityName || "";
  const amphoeId = responseData?.amphoeId;
  const amphoeName = responseData?.amphoeName || "";

  const handleFiscalYearSelect = (fiscalYear) => {
    setSelectedFiscalYearId(fiscalYear.id);
    setIsFiscalYearModalOpen(false);
  };

  const handleBack = () => {
    navigate(`/central/admin/reports/survey-requests/amphoes/${responseData?.amphoeId}`, {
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

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <LayoutDashboard className="w-8 h-8 text-[#eab308]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            รายงานความต้องการครุภัณฑ์/วัสดุ ระดับ รพ.สต.
          </h1>
          <p className="text-sm text-gray-500">
            {amphoeName ? `อำเภอ${amphoeName} - ` : ""}รายชื่อผู้ร้องขอ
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
          {/* Facility Name Display */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              รพ.สต.
            </label>
            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-[#1e3a8a] rounded-lg">
              <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {facilityName || "-"}
                </p>
                <p className="text-xs text-gray-500">
                  รพ.สต.
                </p>
              </div>
            </div>
          </div>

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

      {/* Request Details Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">
            รายการผู้ร้องขอ{reportType === "equipment" ? "ครุภัณฑ์" : "วัสดุ"}: {requestData.length} รายการ
          </h3>
        </div>

        {/* Loading Overlay */}
        {isLoading && requestData.length > 0 && (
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
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  รหัสใบร้องขอ
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  ผู้ป่วย
                </th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  {reportType === "equipment" ? "ครุภัณฑ์" : "วัสดุ"}
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase">
                  จำนวน
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && requestData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : requestData.length > 0 ? (
                <>
                {requestData.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-center text-sm text-gray-500 border-r border-gray-200 sticky left-0 bg-white">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                      {item.assistanceRequest?.code || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                      {item.assistanceRequest?.patient ? (
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span>
                            {item.assistanceRequest.patient.prefix?.name}
                            {item.assistanceRequest.patient.firstName}{" "}
                            {item.assistanceRequest.patient.lastName}
                          </span>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                      {reportType === "equipment"
                        ? (item.equipmentCategory?.name || "-")
                        : (item.material?.name || "-")}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-gray-900">
                      {item.quantity > 0 ? (
                        <span className="px-3 py-1 bg-[#1e3a8a] text-white rounded-lg font-medium">
                          {item.quantity}
                        </span>
                      ) : (
                        <span className="text-gray-300">0</span>
                      )}
                    </td>
                  </tr>
                ))}
                </>
              ) : (
                <tr>
                  <td
                    colSpan={5}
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
