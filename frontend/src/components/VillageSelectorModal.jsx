import { useState, useMemo } from "react";
import {
  Search,
  X,
  Check,
  Home,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";


/**
 * VillageSelectorModal - Modal for selecting a village from a searchable, paginated table
 *
 * @param {boolean} isOpen - Whether the modal is open
 * @param {Function} onClose - Close modal handler
 * @param {Function} onSelect - Selection handler (village) => void
 * @param {number|null} selectedId - Currently selected village ID
 * @param {Array} villages - Array of village objects
 * @param {number|null} tambonId - Filter villages by tambon ID
 */
export default function VillageSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedId,
  villages,
  tambonId,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter villages by tambon and search term
  const filteredVillages = useMemo(() => {
    let result = villages || [];

    // Filter by tambon if specified
    if (tambonId) {
      result = result.filter((v) => v.tambonId === Number(tambonId));
    }

    // Filter by search term
    if (activeSearchTerm) {
      const searchLower = activeSearchTerm.toLowerCase();
      result = result.filter((village) => {
        const nameMatch = village.name?.toLowerCase().includes(searchLower);
        const mooMatch = village.moo?.toString().includes(searchLower);
        return nameMatch || mooMatch;
      });
    }

    return result;
  }, [villages, activeSearchTerm, tambonId]);

  // Pagination logic
  const totalPages = Math.ceil(filteredVillages.length / 20);
  const startIndex = (currentPage - 1) * 20;
  const currentVillages = filteredVillages.slice(
    startIndex,
    startIndex + 20
  );

  // Handle search
  const handleSearch = () => {
    setActiveSearchTerm(searchTerm);
    setCurrentPage(1);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveSearchTerm("");
    setCurrentPage(1);
  };

  // Handle selection
  const handleSelect = (village) => {
    onSelect(village);
    onClose();
  };

  if (!isOpen) return null;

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
              <Home className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                ค้นหาหมู่บ้าน
              </h2>
              <p className="text-sm text-blue-100">
                เลือกหมู่บ้านเพื่อดำเนินการต่อ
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
                placeholder="พิมพ์ชื่อหมู่บ้าน..."
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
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
            * พิมพ์คำค้นและกดปุ่ม "ค้นหา" หรือกด Enter เพื่อค้นหา
          </p>
        </div>

        {/* Table Area */}
        <div className="flex-1 overflow-auto">
          {filteredVillages.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0 shadow-sm">
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    หมู่ที่
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ชื่อหมู่บ้าน
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    ตำบล
                  </th>
                  <th className="py-3 px-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">
                    เลือก
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y bg-white">
                {currentVillages.map((village) => {
                  const isSelected = selectedId === village.id;
                  return (
                    <tr
                      key={village.id}
                      onClick={() => handleSelect(village)}
                      className={`
                        cursor-pointer transition-all border-l-4
                        ${
                          isSelected
                            ? "bg-blue-50 border-l-[#1e3a8a]"
                            : "border-l-transparent hover:bg-gray-50 hover:border-l-[#1e3a8a]/50"
                        }
                      `}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`
                            w-8 h-8 rounded-lg flex items-center justify-center
                            ${
                              isSelected
                                ? "bg-[#1e3a8a] text-white"
                                : "bg-gray-100 text-gray-500"
                            }
                          `}
                          >
                            <span className="text-xs font-bold">
                              {village.moo}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`
                            w-8 h-8 rounded-lg flex items-center justify-center
                            ${
                              isSelected
                                ? "bg-[#1e3a8a] text-white"
                                : "bg-gray-100 text-gray-500"
                            }
                          `}
                          >
                            <Home className="w-4 h-4" />
                          </div>
                          <span
                            className={`font-medium ${
                              isSelected ? "text-[#1e3a8a]" : "text-gray-900"
                            }`}
                          >
                            {village.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {village.tambon?.name || "-"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isSelected ? (
                          <div className="inline-flex items-center justify-center w-8 h-8 bg-[#1e3a8a] rounded-full text-white">
                            <Check className="w-5 h-5" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full border border-gray-200 group-hover:border-[#1e3a8a] mx-auto flex items-center justify-center text-transparent group-hover:text-[#1e3a8a] transition-all">
                            <Check className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <div className="bg-gray-100 p-4 rounded-full mb-3">
                <Search className="w-8 h-8" />
              </div>
              <p className="font-medium">ไม่พบข้อมูลหมู่บ้าน</p>
              <p className="text-sm mt-1">
                {tambonId
                  ? "ลองเปลี่ยนตำบล หรือค้นหาด้วยชื่อหมู่บ้านดูครับ"
                  : "กรุณาเลือกตำบลก่อน"}
              </p>
            </div>
          )}
        </div>

        {/* Footer (Pagination) */}
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-between">
          <div className="text-sm text-gray-500 hidden sm:block">
            แสดง {filteredVillages.length > 0 ? startIndex + 1 : 0} ถึง{" "}
            {Math.min(startIndex + 20, filteredVillages.length)}{" "}
            จากทั้งหมด {filteredVillages.length} หมู่บ้าน
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              ก่อนหน้า
            </button>

            <span className="text-sm font-medium text-gray-700 bg-white px-3 py-2 rounded-lg border">
              หน้า {currentPage} / {totalPages || 1}
            </span>

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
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
