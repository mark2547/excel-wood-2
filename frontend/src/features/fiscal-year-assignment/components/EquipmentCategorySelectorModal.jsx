import { useState, useMemo } from "react";
import { Search, Check, FolderTree, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEquipmentCategories } from "../../../features/equipment-category/hooks/use-equipment-category.js";

const ITEMS_PER_PAGE = 10;

export default function EquipmentCategorySelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedId,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: categories = [], isLoading } = useEquipmentCategories();

  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categories;
    const searchLower = searchTerm.toLowerCase();
    return categories.filter(
      (cat) =>
        cat.name?.toLowerCase().includes(searchLower) ||
        cat.type?.name?.toLowerCase().includes(searchLower)
    );
  }, [categories, searchTerm]);

  const totalPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentCategories = filteredCategories.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleSelect = (category) => {
    onSelect(category);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-6xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b bg-[#1e3a8a] rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg text-white">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">ค้นหาหมวดรายการย่อย</h2>
              <p className="text-sm text-blue-100">เลือกหมวดรายการย่อยของครุภัณฑ์</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:bg-white/10 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="พิมพ์ชื่อหมวดรายการย่อย..."
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">
                  ชื่อหมวดรายการย่อย
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">
                  หมวดรายการหลัก
                </th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">
                  หน่วย
                </th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-600 uppercase w-20">
                  เลือก
                </th>
              </tr>
            </thead>
            <tbody className="divide-y bg-white">
              {currentCategories.map((cat) => (
                <tr
                  key={cat.id}
                  onClick={() => handleSelect(cat)}
                  className={`cursor-pointer transition-all border-l-4 ${
                    selectedId === cat.id
                      ? "bg-blue-50 border-l-[#1e3a8a]"
                      : "border-l-transparent hover:bg-gray-50"
                  }`}
                >
                  <td className="py-3 px-4 font-medium">{cat.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {cat.type?.name || "-"}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{cat.unit}</td>
                  <td className="py-3 px-4 text-center">
                    {selectedId === cat.id ? (
                      <div className="inline-flex w-8 h-8 bg-[#1e3a8a] rounded-full items-center justify-center text-white">
                        <Check className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full border border-gray-200 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> ก่อนหน้า
          </button>
          <span className="text-sm font-medium">
            หน้า {currentPage} / {totalPages || 1}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-3 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 flex items-center gap-1"
          >
            ถัดไป <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
