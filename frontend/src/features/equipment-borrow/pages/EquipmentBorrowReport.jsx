import { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  Building2,
  LayoutDashboard,
  Plus,
  Save,
  X,
  Trash2,
} from "lucide-react";
import { usePermission } from "../../../auth/hooks/use-permission.js";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import FiscalYearSelectorModal from "../../assistance-request/components/FiscalYearSelectorModal.jsx";
import BorrowRequestModal from "../components/BorrowRequestModal.jsx";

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

// Mockup data for equipment allocation
const mockupEquipmentData = [
  {
    equipmentCategoryId: 1,
    equipmentCategory: {
      name: "เก้าอี้รถเข็น",
      unit: "คัน",
    },
    allocatedQuantity: 15,
  },
  {
    equipmentCategoryId: 2,
    equipmentCategory: {
      name: "เตียงคนไข้",
      unit: "ตัว",
    },
    allocatedQuantity: 10,
  },
  {
    equipmentCategoryId: 3,
    equipmentCategory: {
      name: "คอมเพรสเซอร์",
      unit: "เครื่อง",
    },
    allocatedQuantity: 8,
  },
  {
    equipmentCategoryId: 4,
    equipmentCategory: {
      name: "เครื่องดูดฝ้าย",
      unit: "เครื่อง",
    },
    allocatedQuantity: 12,
  },
  {
    equipmentCategoryId: 5,
    equipmentCategory: {
      name: "เครื่องวัดความดัน",
      unit: "เครื่อง",
    },
    allocatedQuantity: 20,
  },
  {
    equipmentCategoryId: 6,
    equipmentCategory: {
      name: "เครื่องวัดน้ำตาลในเลือด",
      unit: "เครื่อง",
    },
    allocatedQuantity: 15,
  },
  {
    equipmentCategoryId: 7,
    equipmentCategory: {
      name: "รถเข็นผู้ป่วย",
      unit: "คัน",
    },
    allocatedQuantity: 6,
  },
];

// Mockup data for borrow info
const mockupBorrowInfo = [
  {
    id: 1,
    requester: "สมชาย ใจดี",
    equipmentName: "เก้าอี้รถเข็น",
    quantity: 1,
    status: "approved",
  },
  {
    id: 2,
    requester: "วิภาดา รักษ์ดี",
    equipmentName: "เก้าอี้รถเข็น",
    quantity: 1,
    status: "approved",
  },
  {
    id: 3,
    requester: "มานี มีตา",
    equipmentName: "เก้าอี้รถเข็น",
    quantity: 1,
    status: "pending",
  },
];

export default function EquipmentBorrowReport() {
  const { user } = usePermission();
  const { data: fiscalYears = [] } = useFiscalYears();

  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState(null);
  const [isFiscalYearModalOpen, setIsFiscalYearModalOpen] = useState(false);
  const [isBorrowRequestModalOpen, setIsBorrowRequestModalOpen] = useState(false);
  const [borrowRequests, setBorrowRequests] = useState(mockupBorrowInfo);
  const [isLoading, setIsLoading] = useState(false);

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

  const facilityName = user?.facility?.name || "รพ.สต.";

  const handleFiscalYearSelect = (fiscalYear) => {
    setSelectedFiscalYearId(fiscalYear.id);
    setIsFiscalYearModalOpen(false);
  };

  const getFiscalYearName = (id) => {
    const fiscalYear = fiscalYears.find((fy) => fy.id === id);
    return fiscalYear?.year || "";
  };

  const handleAddBorrowRequest = (newRequest) => {
    setBorrowRequests([...borrowRequests, { ...newRequest, id: Date.now(), status: "pending" }]);
    setIsBorrowRequestModalOpen(false);
  };

  const handleRemoveRequest = (id) => {
    setBorrowRequests(borrowRequests.filter((req) => req.id !== id));
  };

  const handleStatusChange = (id, newStatus) => {
    setBorrowRequests(
      borrowRequests.map((req) =>
        req.id === id ? { ...req, status: newStatus } : req
      )
    );
  };

  const handleSave = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      // Handle save logic here
      console.log("Saving borrow requests:", borrowRequests);
    }, 1000);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      approved: { label: "อนุมัติ", className: "bg-green-100 text-green-800" },
      rejected: { label: "ไม่อนุมัติ", className: "bg-red-100 text-red-800" },
      pending: { label: "รออนุมัติ", className: "bg-yellow-100 text-yellow-800" },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <LayoutDashboard className="w-8 h-8 text-[#eab308]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            ระบบการยืมครุภัณฑ์
          </h1>
          <p className="text-sm text-gray-500">
            รายการครุภัณฑ์และข้อมูลการยืม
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

      {/* Section 2: Equipment Allocation Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">รายการครุภัณฑ์ที่ได้รับการจัดสรร</h3>
        </div>

        {/* Loading overlay */}
        {isLoading && mockupEquipmentData.length > 0 && (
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
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase">
                  จำนวนที่ได้รับการจัดสรร
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && mockupEquipmentData.length === 0 ? (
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
              ) : mockupEquipmentData.length > 0 ? (
                mockupEquipmentData.map((item, index) => (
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
                    <td className="px-6 py-4 text-center text-sm text-gray-900">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {item.allocatedQuantity} {item.equipmentCategory?.unit || ""}
                      </span>
                    </td>
                  </tr>
                ))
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

      {/* Section 3: Borrow Request Approval Table */}
      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Header with Add Button */}
        <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
          <h3 className="font-bold text-gray-700">ระบบการอนุมัติรายการสำหรับยืมครุภัณฑ์</h3>
          <button
            onClick={() => setIsBorrowRequestModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            เพิ่มรายการ
          </button>
        </div>

        {/* Loading overlay */}
        {isLoading && borrowRequests.length > 0 && (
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
                  ชื่อผู้ร้องขอ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  รายการครุภัณฑ์
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  จำนวน
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  การอนุมัติ
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase w-24">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && borrowRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : borrowRequests.length > 0 ? (
                borrowRequests.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                      {item.requester}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-200">
                      {item.equipmentName}
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-gray-900 border-r border-gray-200">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 text-center border-r border-gray-200">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className="px-3 py-1 rounded-lg text-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      >
                        <option value="pending">รออนุมัติ</option>
                        <option value="approved">อนุมัติ</option>
                        <option value="rejected">ไม่อนุมัติ</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleRemoveRequest(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    ไม่มีรายการร้องขอ คลิกปุ่มเพิ่มรายการเพื่อเริ่มต้น
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Save Button */}
        {borrowRequests.length > 0 && (
          <div className="p-4 bg-gray-50 border-t flex justify-end">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-3 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {isLoading ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        )}
      </div>

      {/* Fiscal Year Selector Modal */}
      <FiscalYearSelectorModal
        isOpen={isFiscalYearModalOpen}
        onClose={() => setIsFiscalYearModalOpen(false)}
        onSelect={handleFiscalYearSelect}
        selectedId={selectedFiscalYearId}
      />

      {/* Borrow Request Modal */}
      <BorrowRequestModal
        isOpen={isBorrowRequestModalOpen}
        onClose={() => setIsBorrowRequestModalOpen(false)}
        onSubmit={handleAddBorrowRequest}
        equipmentData={mockupEquipmentData}
      />
    </div>
  );
}
