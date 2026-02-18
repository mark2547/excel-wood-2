import { useState, useEffect, useMemo } from "react";
import { Calendar, Building2, Save, Search } from "lucide-react";
import { useFiscalYears } from "../../fiscal-year-assignment/hooks/use-fiscal-year.js";
import { usePurchaseOrderSummary } from "../hooks/use-purchase-order.js";
import { useGetPurchaseOrderByOrderNumber } from "../hooks/use-purchase-order.js";
import { useUpsertPurchaseOrder } from "../hooks/use-purchase-order.js";
import FiscalYearSelectorModal from "../../assistance-request/components/FiscalYearSelectorModal.jsx";
import FacilitySelectorModal from "../../../components/FacilitySelectorModal.jsx";
import Swal from "sweetalert2";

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

export default function EquipmentPurchaseOrder() {
  const { data: fiscalYears = [] } = useFiscalYears();
  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState(null);
  const [selectedFacilityId, setSelectedFacilityId] = useState(null);
  const [selectedFacilityName, setSelectedFacilityName] = useState("");
  const [isFiscalYearModalOpen, setIsFiscalYearModalOpen] = useState(false);
  const [isFacilityModalOpen, setIsFacilityModalOpen] = useState(false);
  const [searchOrderNumber, setSearchOrderNumber] = useState("");

  // Local state for purchase quantities
  const [purchaseQuantities, setPurchaseQuantities] = useState({});

  const currentFiscalYear = useMemo(() => getCurrentFiscalYear(), []);

  // Search by order number
  const { data: searchResult, isLoading: isSearching, refetch: searchByOrderNumber } = useGetPurchaseOrderByOrderNumber(
    searchOrderNumber,
    { enabled: false }
  );

  // Auto-set fiscal year on mount
  useEffect(() => {
    if (fiscalYears.length > 0 && !selectedFiscalYearId) {
      const currentFY = fiscalYears.find((fy) => fy.year === currentFiscalYear);
      if (currentFY) {
        setSelectedFiscalYearId(currentFY.id);
      }
    }
  }, [fiscalYears, currentFiscalYear]);

  // Fetch summary data
  const { data: response, isLoading } = usePurchaseOrderSummary({
    fiscalYearId: selectedFiscalYearId,
    facilityId: selectedFacilityId,
    type: "equipment"
  });

  const items = response?.data || [];
  const source = response?.source || "assistance_request";

  // Initialize purchase quantities when data loads
  useEffect(() => {
    if (items.length > 0) {
      const initialQuantities = {};
      items.forEach((item) => {
        initialQuantities[item.id] = item.purchaseQty || 0;
      });
      setPurchaseQuantities(initialQuantities);
    }
  }, [items]);

  const upsertMutation = useUpsertPurchaseOrder({
    onSuccess: (data) => {
      Swal.fire({
        icon: "success",
        title: "บันทึกข้อมูลสำเร็จ",
        text: `เลขที่ใบจัดซื้อ: ${data.orderNumber}`,
        confirmButtonColor: "#1e3a8a",
      }).then(() => {
        // Reset form but keep fiscal year
        setSelectedFacilityId(null);
        setSelectedFacilityName("");
        setPurchaseQuantities({});
      });
    }
  });

  const handleFiscalYearSelect = (fiscalYear) => {
    setSelectedFiscalYearId(fiscalYear.id);
    setIsFiscalYearModalOpen(false);
    setSelectedFacilityId(null); // Reset facility when fiscal year changes
    setSelectedFacilityName(""); // Reset facility name
    setPurchaseQuantities({});
  };

  const handleFacilitySelect = (facility) => {
    setSelectedFacilityId(facility.id);
    setSelectedFacilityName(facility.name);
    setIsFacilityModalOpen(false);
  };

  const handleQuantityChange = (itemId, value) => {
    setPurchaseQuantities((prev) => ({
      ...prev,
      [itemId]: value === "" ? "" : Number(value)
    }));
  };

  const getFiscalYearName = (id) => {
    const fiscalYear = fiscalYears.find((fy) => fy.id === id);
    return fiscalYear?.year || "";
  };

  const handleSave = () => {
    if (!selectedFiscalYearId || !selectedFacilityId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกข้อมูล",
        text: "กรุณาเลือกปีงบประมาณและหน่วยบริการ",
        confirmButtonColor: "#1e3a8a"
      });
      return;
    }

    // Build items array with only items that have quantities
    const itemsToSave = items
      .filter((item) => purchaseQuantities[item.id] > 0)
      .map((item) => ({
        id: item.id,
        quantity: purchaseQuantities[item.id]
      }));

    if (itemsToSave.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "ไม่มีรายการที่จะบันทึก",
        text: "กรุณาระบุจำนวนที่จะจัดซื้ออย่างน้อย 1 รายการ",
        confirmButtonColor: "#1e3a8a"
      });
      return;
    }

    upsertMutation.mutate({
      fiscalYearId: selectedFiscalYearId,
      facilityId: selectedFacilityId,
      type: "equipment",
      items: itemsToSave
    });
  };

  const handleSearchByOrderNumber = async () => {
    if (!searchOrderNumber.trim()) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาระบุเลขที่ใบจัดซื้อ",
        text: "เช่น 68001",
        confirmButtonColor: "#1e3a8a"
      });
      return;
    }

    console.log('[Frontend] Searching for order number:', searchOrderNumber);

    try {
      const result = await searchByOrderNumber();
      console.log('[Frontend] Search result:', result);

      if (result?.data?.data) {
        const po = result.data.data;
        console.log('[Frontend] Purchase order data:', po);
        console.log('[Frontend] Equipment categories:', po.purchaseOrderEquipmentCategories);
        console.log('[Frontend] Materials:', po.purchaseOrderMaterials);

        // Check if this is a material order (not equipment)
        const hasEquipment = po.purchaseOrderEquipmentCategories && po.purchaseOrderEquipmentCategories.length > 0;
        const hasMaterials = po.purchaseOrderMaterials && po.purchaseOrderMaterials.length > 0;

        console.log('[Frontend] hasEquipment:', hasEquipment, 'hasMaterials:', hasMaterials);

        if (hasMaterials && !hasEquipment) {
          Swal.fire({
            icon: "error",
            title: "ไม่พบเลขที่ใบจัดซื้อ",
            text: `ไม่พบครุภัณฑ์ในเลขที่ ${po.orderNumber}`,
            confirmButtonColor: "#1e3a8a"
          });
          return;
        }

        // Get facility from equipment categories
        const equipmentCategory = po.purchaseOrderEquipmentCategories?.[0];
        console.log('[Frontend] Equipment category:', equipmentCategory);

        if (!equipmentCategory) {
          Swal.fire({
            icon: "error",
            title: "ไม่พบข้อมูลรายการครุภัณฑ์",
            text: "เลขที่ใบจัดซื้อนี้ไม่มีรายการครุภัณฑ์",
            confirmButtonColor: "#1e3a8a"
          });
          return;
        }

        // Try to find fiscal year (optional - won't block if not found)
        const fiscalYear = fiscalYears.find((fy) => fy.year === po.fiscalYearSnapshot);

        // Set fiscal year and facility (fiscal year can be null if not in list)
        setSelectedFiscalYearId(fiscalYear?.id || null);
        setSelectedFacilityId(equipmentCategory.facilityId);
        setSelectedFacilityName(equipmentCategory.facility?.name || "");

        Swal.fire({
          icon: "success",
          title: "พบข้อมูล",
          text: `เลขที่ใบจัดซื้อ: ${po.orderNumber}`,
          confirmButtonColor: "#1e3a8a"
        });
      } else {
        console.log('[Frontend] No data in result');
        Swal.fire({
          icon: "error",
          title: "ไม่พบเลขที่ใบจัดซื้อ",
          text: "ไม่พบเลขที่ใบจัดซื้อที่ค้นหา",
          confirmButtonColor: "#1e3a8a"
        });
      }
    } catch (error) {
      console.error('[Frontend] Search error:', error);
      Swal.fire({
        icon: "error",
        title: "ไม่พบเลขที่ใบจัดซื้อ",
        text: "ไม่พบเลขที่ใบจัดซื้อที่ค้นหา",
        confirmButtonColor: "#1e3a8a"
      });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <div className="w-10 h-10 rounded-lg bg-[#eab308] flex items-center justify-center">
          <Save className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            จัดซื้อครุภัณฑ์
          </h1>
          <p className="text-sm text-gray-500">
            ระบบจัดการการจัดซื้อครุภัณฑ์สำหรับ รพ.สต.
          </p>
        </div>
      </div>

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

          {/* Facility Selector */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              หน่วยบริการ (รพ.สต.)
            </label>
            <div
              onClick={() => setIsFacilityModalOpen(true)}
              className="relative flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] bg-blue-50 border-[#1e3a8a]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedFacilityName || "เลือกหน่วยบริการ"}
                  </p>
                  <p className="text-xs text-gray-500">รพ.สต.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search by Order Number Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ค้นหาด้วยเลขที่ใบจัดซื้อ
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchOrderNumber}
                onChange={(e) => setSearchOrderNumber(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchByOrderNumber()}
                placeholder="เช่น 68001"
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a]"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
          <button
            onClick={handleSearchByOrderNumber}
            disabled={isSearching || !searchOrderNumber.trim()}
            className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSearching ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                กำลังค้นหา...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                ค้นหา
              </>
            )}
          </button>
        </div>
      </div>

      {/* Purchase Order Table */}
      {selectedFacilityId && (
        <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden">
          {/* Header */}
          <div className="p-4 bg-gray-50 border-b">
            <h3 className="font-bold text-gray-700">
              {source === "purchase_order" ? "แก้ไขข้อมูลการจัดซื้อ" : "สร้างใบจัดซื้อใหม่"}
            </h3>
          </div>

          {/* Loading State */}
          {isLoading && items.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                กำลังโหลดข้อมูล...
              </p>
            </div>
          )}

          {/* Table */}
          {!isLoading && items.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase w-16 border-r border-gray-200">
                      ลำดับ
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase w-64 border-r border-gray-200">
                      รายการ
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase w-32 border-r border-gray-200">
                      จำนวนที่ขอ
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase w-40">
                      จำนวนที่จะจัดซื้อ
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.map((item, index) => (
                    <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3 text-center text-sm text-gray-500 border-r border-gray-200">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600 border-r border-gray-200">
                        {item.requestedQty ? (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                            {item.requestedQty.toLocaleString("th-TH")}
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center text-sm">
                        <input
                          type="number"
                          min="0"
                          value={purchaseQuantities[item.id] ?? ""}
                          onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                          className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a]"
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && items.length === 0 && selectedFacilityId && (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <p className="font-medium">ไม่พบข้อมูลครุภัณฑ์</p>
              <p className="text-sm mt-1">
                ไม่มีความต้องการครุภัณฑ์สำหรับ รพ.สต. แห่งนี้ในปีงบประมาณที่เลือก
              </p>
            </div>
          )}

          {/* Save Button */}
          {!isLoading && items.length > 0 && (
            <div className="p-4 bg-gray-50 border-t flex justify-end">
              <button
                onClick={handleSave}
                disabled={upsertMutation.isPending}
                className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {upsertMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    กำลังบันทึก...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    บันทึก
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Select Facility Message */}
      {!selectedFacilityId && selectedFiscalYearId && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-lg font-medium text-gray-700">
            กรุณาเลือกหน่วยบริการ (รพ.สต.)
          </p>
          <p className="text-sm text-gray-500 mt-2">
            เพื่อดูข้อมูลความต้องการครุภัณฑ์
          </p>
        </div>
      )}

      {/* Modals */}
      <FiscalYearSelectorModal
        isOpen={isFiscalYearModalOpen}
        onClose={() => setIsFiscalYearModalOpen(false)}
        onSelect={handleFiscalYearSelect}
        selectedId={selectedFiscalYearId}
      />
      <FacilitySelectorModal
        isOpen={isFacilityModalOpen}
        onClose={() => setIsFacilityModalOpen(false)}
        onSelect={handleFacilitySelect}
        selectedId={selectedFacilityId}
      />
    </div>
  );
}
