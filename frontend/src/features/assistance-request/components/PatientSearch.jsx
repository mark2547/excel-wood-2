import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, User, X, ChevronLeft, ChevronRight } from "lucide-react";
import { usePatientSearch } from "../hooks/use-assistance-request.js";

const ITEMS_PER_PAGE = 20;

/**
 * PatientSearch - Component for searching and selecting patients
 *
 * @param {boolean} isOpen - Whether the modal is open
 * @param {Function} onClose - Close modal handler
 * @param {Function} onSelect - Selection handler (patient) => void
 * @param {Function} onOpenClick - Handler to open the modal (button trigger)
 */
export default function PatientSearch({ isOpen, onClose, onSelect, onOpenClick }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: response, isLoading } = usePatientSearch(
    { search: activeSearchTerm, page: currentPage, limit: ITEMS_PER_PAGE },
    { enabled: isOpen }
  );
  const patients = response?.data || [];
  const pagination = response?.pagination || { total: 0, totalPages: 1 };

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setActiveSearchTerm("");
      setCurrentPage(1);
    }
  }, [isOpen]);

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

  // Handle selection
  const handleSelect = (patient) => {
    onSelect(patient);
    onClose();
    setSearchTerm("");
    setActiveSearchTerm("");
  };

  // If not open, return trigger button
  if (!isOpen) {
    return (
      <button
        onClick={onOpenClick}
        className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#1e3a8a] hover:bg-blue-50 transition-all flex items-center justify-center gap-3"
      >
        <Search className="w-5 h-5 text-gray-400" />
        <span className="text-gray-600 font-medium">ค้นหาผู้ป่วย</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-6xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-[#1e3a8a] rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg text-white">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                ค้นหาผู้ป่วย
              </h2>
              <p className="text-sm text-blue-100">
                ค้นหาจากฐานข้อมูลการสำรวจ (ผู้พิการ, กึ่งเฉียบพลัน, ภาวะพึ่งพิง, ผู้สูงอายุ) - ในอำเภอเดียวกับ รพ.สต.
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
                inputMode="numeric"
                pattern="\d*"
                placeholder="พิมพ์เลขบัตรประชาชน (13 หลัก)..."
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] transition-all"
                value={searchTerm}
                onChange={(e) => {
                  // Only allow digits and max 13 characters
                  const value = e.target.value.replace(/\D/g, '');
                  setSearchTerm(value.slice(0, 13));
                }}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searchTerm.length !== 13 || isLoading}
              className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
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
            * พิมพ์เลขบัตรประชาชน (13 หลัก) และกดปุ่ม &quot;ค้นหา&quot; หรือกด Enter เพื่อค้นหา
          </p>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-400">กำลังค้นหา...</div>
            </div>
          ) : patients.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0 shadow-sm">
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ชื่อ-นามสกุล
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    เลขบัตรประชาชน
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    อายุ
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ประเภทผู้ป่วย
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ที่อยู่
                  </th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">
                    เลือก
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {patients.map((patient) => (
                  <tr
                    key={patient.id}
                    onClick={() => handleSelect(patient)}
                    className="cursor-pointer transition-all border-l-4 border-l-transparent hover:bg-gray-50 hover:border-l-[#1e3a8a]/50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100 text-gray-500">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-gray-900">
                          {patient.prefix?.name}{patient.firstName} {patient.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {patient.citizenId}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {patient.ageYears} ปี
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      <span className="px-2 py-1 bg-blue-100 text-[#1e3a8a] rounded-full text-xs font-medium">
                        {patient.memberAnswer?.patientType?.name || patient.memberAnswer?.disabilityType?.name || "-"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {patient.household?.houseNo && (
                        <>
                          บ.{patient.household.houseNo}
                          {patient.household?.moo && ` ม.${patient.household.moo}`}
                          {patient.household?.village && ` ${patient.household.village}`}
                        </>
                      )}
                      {patient.tambon && (
                        <span className="text-xs text-gray-500 block">
                          ต.{patient.tambon.name}{patient.amphoe ? ` อ.${patient.amphoe.name}` : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button className="px-3 py-1 bg-[#1e3a8a] text-white rounded-lg text-sm font-medium hover:bg-[#172554] transition-colors">
                        เลือก
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <div className="bg-gray-100 p-4 rounded-full mb-3">
                <Search className="w-8 h-8" />
              </div>
              <p className="font-medium">ไม่พบข้อมูลผู้ป่วย</p>
              <p className="text-sm mt-1">
                {activeSearchTerm
                  ? "ไม่พบเลขบัตรประชาชนที่ค้นหา หรือผู้ป่วยไม่อยู่ในอำเภอเดียวกับ รพ.สต."
                  : "ไม่มีข้อมูลผู้ป่วยในระบบ"}
              </p>
              {activeSearchTerm && (
                <button
                  onClick={() => navigate("/facility/staff/members/create")}
                  className="mt-4 px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors"
                >
                  เพิ่มข้อมูลผู้ป่วย
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer (Pagination) */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-between">
          <div className="text-sm text-gray-500 hidden sm:block">
            แสดง {patients.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} ถึง{" "}
            {Math.min(currentPage * ITEMS_PER_PAGE, pagination.total)}{" "}
            จากทั้งหมด {pagination.total} คน
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              ก่อนหน้า
            </button>

            <span className="text-sm font-medium text-gray-700 bg-white px-3 py-2 rounded-lg border">
              หน้า {currentPage} / {pagination.totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages))}
              disabled={currentPage === pagination.totalPages || pagination.totalPages === 0}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-1"
            >
              ถัดไป
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
