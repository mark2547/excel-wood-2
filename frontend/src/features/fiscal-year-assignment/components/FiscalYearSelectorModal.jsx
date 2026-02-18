import { useState } from "react";
import { Search, X, Check, Calendar, Plus } from "lucide-react";
import { useFiscalYears, useCreateFiscalYear } from "../hooks/use-fiscal-year.js";
import Swal from "sweetalert2";

export default function FiscalYearSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedId,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [newYear, setNewYear] = useState("");

  const { data: fiscalYears = [], isLoading } = useFiscalYears();
  const createMutation = useCreateFiscalYear({
    onSuccess: () => {
      setNewYear("");
      Swal.fire({
        icon: "success",
        title: "สร้างปีงบประมาณสำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    },
    onError: (err) => {
      const errorMessage = err.response?.data?.error || err.message || "ไม่สามารถสร้างปีงบประมาณได้";
      Swal.fire({
        icon: "error",
        title: errorMessage,
        confirmButtonColor: "#1e3a8a",
      });
    },
  });

  const filteredYears = fiscalYears.filter((fy) =>
    fy.year.includes(searchTerm)
  );

  const handleSelect = (fiscalYear) => {
    onSelect(fiscalYear);
    onClose();
  };

  const handleCreateYear = () => {
    if (!newYear.trim()) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาระบุปีงบประมาณ",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }
    if (!/^\d{4}$/.test(newYear.trim())) {
      Swal.fire({
        icon: "warning",
        title: "ปีงบประมาณต้องเป็น 4 หลัก",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }
    createMutation.mutate({ year: newYear.trim() });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-[#1e3a8a] rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg text-white">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">เลือกปีงบประมาณ</h2>
              <p className="text-sm text-blue-100">เลือกหรือสร้างปีงบประมาณใหม่</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:bg-white/10 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Create new fiscal year section */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              สร้างปีงบประมาณใหม่
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="เช่น 2569"
                value={newYear}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                  setNewYear(value);
                }}
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              />
              <button
                onClick={handleCreateYear}
                disabled={createMutation.isPending}
                className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] disabled:opacity-50 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {createMutation.isPending ? "กำลังสร้าง..." : "สร้าง"}
              </button>
            </div>
          </div>

          {/* Search section */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="ค้นหาปีงบประมาณ..."
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, "");
                setSearchTerm(value);
              }}
            />
          </div>

          {/* Table */}
          <div className="border rounded-lg overflow-hidden">
            {filteredYears.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      ปีงบประมาณ
                    </th>
                    <th className="py-3 px-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">
                      เลือก
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y bg-white">
                  {filteredYears.map((fy) => {
                    const isSelected = selectedId === fy.id;
                    return (
                      <tr
                        key={fy.id}
                        onClick={() => handleSelect(fy)}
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
                                w-10 h-10 rounded-lg flex items-center justify-center
                                ${
                                  isSelected
                                    ? "bg-[#1e3a8a] text-white"
                                    : "bg-gray-100 text-gray-500"
                                }
                              `}
                            >
                              <Calendar className="w-5 h-5" />
                            </div>
                            <span
                              className={`font-bold text-lg ${
                                isSelected ? "text-[#1e3a8a]" : "text-gray-900"
                              }`}
                            >
                              {fy.year}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isSelected ? (
                            <div className="inline-flex items-center justify-center w-8 h-8 bg-[#1e3a8a] rounded-full text-white">
                              <Check className="w-5 h-5" />
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-full border border-gray-200 mx-auto flex items-center justify-center text-transparent group-hover:text-[#1e3a8a]">
                              <Check className="w-5 h-5" />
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
                  <Calendar className="w-8 h-8" />
                </div>
                <p className="font-medium">
                  {isLoading ? "กำลังโหลด..." : "ไม่พบปีงบประมาณ"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
