import { useState, useEffect } from "react";
import { Search, Check, X, Package, ChevronLeft, ChevronRight } from "lucide-react";
import { useFiscalYearEquipmentAssignments } from "../hooks/use-assistance-request.js";

const ITEMS_PER_PAGE = 20;

/**
 * EquipmentSelectorModal - Multi-select modal for equipment categories (NEW PATTERN)
 *
 * @param {boolean} isOpen - Whether the modal is open
 * @param {Function} onClose - Close modal handler
 * @param {Function} onConfirm - (selectedItems) => void
 * @param {number} fiscalYearId - Fiscal year to filter by
 * @param {Array} selectedAssignmentIds - Currently selected assignment IDs
 */
export default function EquipmentSelectorModal({
  isOpen,
  onClose,
  onConfirm,
  fiscalYearId,
  selectedAssignmentIds = [],
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [tempSelected, setTempSelected] = useState(new Set(selectedAssignmentIds));

  // Fetch equipment assignments with search and pagination from backend
  const { data: response = {}, isLoading } = useFiscalYearEquipmentAssignments(
    {
      fiscalYearId,
      search: activeSearchTerm,
      page: currentPage,
      limit: ITEMS_PER_PAGE,
    },
    { enabled: isOpen && !!fiscalYearId }
  );

  const assignments = response?.data || [];
  const pagination = response?.pagination || { totalPages: 1 };
  const totalPages = pagination.totalPages;

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTempSelected(new Set(selectedAssignmentIds));
      setSearchTerm("");
      setActiveSearchTerm("");
      setCurrentPage(1);
    }
  }, [isOpen, selectedAssignmentIds]);

  // Handle search button click
  const handleSearch = () => {
    setActiveSearchTerm(searchTerm);
    setCurrentPage(1);
  };

  // Handle Enter key press
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveSearchTerm("");
    setCurrentPage(1);
  };

  // Toggle selection
  const handleToggle = (assignmentId) => {
    const newSet = new Set(tempSelected);
    if (newSet.has(assignmentId)) {
      newSet.delete(assignmentId);
    } else {
      newSet.add(assignmentId);
    }
    setTempSelected(newSet);
  };

  // Confirm selection
  const handleConfirm = () => {
    const selectedItems = assignments.filter((a) => tempSelected.has(a.id));
    onConfirm(selectedItems);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full max-w-6xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-[#1e3a8a] rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg text-white">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">เลือกครุภัณฑ์</h2>
              <p className="text-sm text-blue-100">
                เลือกครุภัณฑ์ที่ต้องการร้องขอ (สามารถเลือกหลายรายการ)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:bg-white/10 hover:text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="ค้นหาชื่อครุภัณฑ์..."
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              ค้นหา
            </button>
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                ล้าง
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            * พิมพ์คำค้นและกดปุ่ม &quot;ค้นหา&quot; หรือกด Enter เพื่อค้นหา
          </p>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-400">กำลังโหลด...</div>
            </div>
          ) : assignments.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0 shadow-sm">
                <tr>
                  <th className="py-3 px-4 w-16 text-center">เลือก</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ชื่อครุภัณฑ์
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    หน่วย
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {assignments.map((assignment) => {
                  const isSelected = tempSelected.has(assignment.id);
                  return (
                    <tr
                      key={assignment.id}
                      onClick={() => handleToggle(assignment.id)}
                      className={`
                        cursor-pointer transition-all border-l-4
                        ${
                          isSelected
                            ? "bg-blue-50 border-l-[#1e3a8a]"
                            : "border-l-transparent hover:bg-gray-50"
                        }
                      `}
                    >
                      <td className="py-3 px-4 text-center">
                        <div
                          className={`
                            w-6 h-6 rounded border-2 flex items-center justify-center mx-auto cursor-pointer transition-colors
                            ${
                              isSelected
                                ? "bg-[#1e3a8a] border-[#1e3a8a]"
                                : "border-gray-300 hover:border-[#1e3a8a]"
                            }
                          `}
                        >
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-medium ${
                            isSelected ? "text-[#1e3a8a]" : "text-gray-900"
                          }`}
                        >
                          {assignment.equipmentCategory?.name || "-"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {assignment.equipmentCategory?.unit || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <div className="bg-gray-100 p-4 rounded-full mb-3">
                <Package className="w-8 h-8" />
              </div>
              <p className="font-medium">ไม่พบข้อมูลครุภัณฑ์</p>
              <p className="text-sm mt-1">
                {activeSearchTerm
                  ? "ไม่พบรายการที่ตรงกับคำค้นที่ค้นหา"
                  : "ไม่มีครุภัณฑ์ที่กำหนดไว้สำหรับปีงบประมาณนี้"}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-between">
          {/* Pagination */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              ก่อนหน้า
            </button>
            <span className="text-sm font-medium text-gray-700 bg-white px-3 py-2 rounded-lg border">
              หน้า {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              ถัดไป
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            disabled={tempSelected.size === 0}
            className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ยืนยัน ({tempSelected.size} รายการ)
          </button>
        </div>
      </div>
    </div>
  );
}
