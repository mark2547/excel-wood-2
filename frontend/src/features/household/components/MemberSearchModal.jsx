// components/MemberSearchModal.jsx
import { useState, useEffect } from "react";
import { Search, User, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemberSearch } from "../hooks/use-members"; // ปรับ path ให้ตรงกับโครงสร้างโปรเจกต์ของคุณ

const ITEMS_PER_PAGE = 10; // ปรับจำนวนต่อหน้าตามต้องการ

const MemberSearchModal = ({ isOpen, onClose, onSelectMember }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // เรียก API ค้นหา
  const { data: searchResponse, isLoading: searchLoading } = useMemberSearch(
    { search: activeSearchTerm, page: currentPage, limit: ITEMS_PER_PAGE },
    { enabled: isOpen } // ค้นหาเมื่อ Modal เปิดอยู่เท่านั้น
  );

  const searchResults = searchResponse?.data || [];
  const searchPagination = searchResponse?.pagination || { total: 0, totalPages: 1 };

  // Reset เมื่อเปิด Modal ใหม่
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setActiveSearchTerm("");
      setCurrentPage(1);
    }
  }, [isOpen]);

  const handleSearch = () => {
    setActiveSearchTerm(searchTerm);
    setCurrentPage(1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveSearchTerm("");
    setCurrentPage(1);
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
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">ค้นหาประชากร</h2>
              <p className="text-sm text-blue-100">ค้นหาด้วยชื่อ, นามสกุล หรือเลขบัตรประชาชน</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:bg-white/10 hover:text-white rounded-full transition-colors">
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
                placeholder="พิมพ์ชื่อ, นามสกุล หรือเลขบัตรประชาชน..."
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
            </div>
            <button onClick={handleSearch} className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] flex items-center gap-2">
              <Search className="w-5 h-5" /> ค้นหา
            </button>
            {searchTerm && (
              <button onClick={handleClearSearch} className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 flex items-center gap-2">
                <X className="w-5 h-5" /> ล้าง
              </button>
            )}
          </div>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto">
          {searchLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-[#1e3a8a]" />
              <span className="ml-2 text-gray-400">กำลังค้นหา...</span>
            </div>
          ) : searchResults.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0 shadow-sm">
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">ชื่อ-นามสกุล</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">เลขบัตรฯ</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">อายุ</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">ที่อยู่</th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-600 uppercase w-20">เลือก</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {searchResults.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      {member.prefix?.name || ""}{member.firstName} {member.lastName}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{member.citizenId || "-"}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{member.ageYears || 0} ปี</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {member.household?.houseNo ? `บ้านเลขที่ ${member.household.houseNo}` : "-"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onSelectMember(member)}
                        className="px-3 py-1 bg-[#1e3a8a] text-white rounded-lg text-sm font-medium hover:bg-[#172554]"
                      >
                        เลือก
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Search className="w-12 h-12 mb-2 opacity-20" />
              <p>ไม่พบข้อมูลประชากร</p>
            </div>
          )}
        </div>

        {/* Footer / Pagination */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-between">
          <div className="text-sm text-gray-500">
             หน้า {currentPage} จาก {searchPagination.totalPages} (ทั้งหมด {searchPagination.total} คน)
          </div>
          <div className="flex gap-2">
            <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-2 border rounded hover:bg-white disabled:opacity-50"
            >
                <ChevronLeft size={20} />
            </button>
            <button
                disabled={currentPage >= searchPagination.totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="p-2 border rounded hover:bg-white disabled:opacity-50"
            >
                <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberSearchModal;