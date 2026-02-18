import { useState, useEffect } from "react";
import { Calendar, User, X, Package } from "lucide-react";
import { useSurveyRequestMaterialDetails } from "../hooks/use-survey-request.js";
import { useSurveyRequestSummary } from "../hooks/use-survey-request.js";

/**
 * MaterialDetailModal - Modal for viewing material request details
 *
 * @param {boolean} isOpen - Whether the modal is open
 * @param {Function} onClose - Close modal handler
 * @param {number} fiscalYearId - Fiscal year ID
 * @param {number} materialId - Material ID
 * @param {string} materialName - Material name
 */
export default function MaterialDetailModal({
  isOpen,
  onClose,
  fiscalYearId,
  materialId,
  materialName,
}) {
  const [selectedMaterialId, setSelectedMaterialId] = useState(materialId);

  // Update selected material when prop changes
  useEffect(() => {
    if (materialId) {
      setSelectedMaterialId(materialId);
    }
  }, [materialId]);

  // Fetch summary to get available materials
  const { data: summaryResponse = {} } = useSurveyRequestSummary(
    { fiscalYearId },
    { enabled: isOpen && !!fiscalYearId }
  );
  const availableMaterials = summaryResponse?.materialData || [];

  // Fetch details for selected material
  const { data: detailsResponse = {}, isLoading } = useSurveyRequestMaterialDetails(
    { fiscalYearId, materialId: selectedMaterialId },
    { enabled: isOpen && !!fiscalYearId && !!selectedMaterialId }
  );
  const detailsData = detailsResponse?.data || [];

  // Get selected material name
  const selectedMaterialName = availableMaterials.find(
    (m) => m.materialId === selectedMaterialId
  )?.material?.name || materialName || "-";

  // Get facility name from first detail item
  const facilityName = detailsData.length > 0
    ? detailsData[0].assistanceRequest?.facility?.name
    : null;

  // Prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-[#1e3a8a] rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg text-white">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">รายการผู้ร้องขอวัสดุ</h2>
              <p className="text-sm text-blue-100">{selectedMaterialName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:bg-white/10 hover:text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Material Selector */}
        {availableMaterials.length > 1 ? (
          <div className="p-4 border-b bg-blue-50">
            {facilityName && (
              <div className="mb-3 px-3 py-2 bg-white rounded-lg border border-[#1e3a8a]">
                <span className="text-sm font-semibold text-[#1e3a8a]">{facilityName}</span>
              </div>
            )}
            <label className="block text-sm font-medium text-gray-700 mb-2">
              เลือกวัสดุ
            </label>
            <select
              value={selectedMaterialId}
              onChange={(e) => setSelectedMaterialId(Number(e.target.value))}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] transition-all"
            >
              {availableMaterials.map((mat) => (
                <option key={mat.materialId} value={mat.materialId}>
                  {mat.material?.name} (จำนวน: {mat.totalQuantity})
                </option>
              ))}
            </select>
          </div>
        ) : facilityName ? (
          <div className="p-4 border-b bg-blue-50">
            <div className="px-3 py-2 bg-white rounded-lg border border-[#1e3a8a]">
              <span className="text-sm font-semibold text-[#1e3a8a]">{facilityName}</span>
            </div>
          </div>
        ) : null}

        {/* Table */}
        <div className="flex-1 overflow-auto">
          {isLoading && detailsData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]" />
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
            </div>
          ) : detailsData.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                    รหัสใบร้องขอ
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                    ผู้ป่วย
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase">
                    จำนวน
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {detailsData.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                      {item.assistanceRequest?.code || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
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
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-[#1e3a8a] text-white rounded-lg text-sm font-medium">
                        {item.quantity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <div className="bg-gray-100 p-4 rounded-full mb-3">
                <Package className="w-8 h-8" />
              </div>
              <p className="font-medium">ไม่พบข้อมูล</p>
              <p className="text-sm mt-1">ไม่มีรายการวัสดุที่บันทึก</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-between">
          <div className="text-sm text-gray-500">
            ทั้งหมด <span className="font-bold text-[#1e3a8a]">{detailsData.length}</span> รายการ
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}
