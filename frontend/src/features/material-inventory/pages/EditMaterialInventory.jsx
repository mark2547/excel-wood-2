import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, Plus, Minus, X } from "lucide-react";
import {
  useMaterialInventory,
  useIncrementMaterialQuantity,
  useDecrementMaterialQuantity,
} from "../hooks/use-material-inventory.js";
import Swal from "sweetalert2";

function EditMaterialInventory() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Parse composite key: format is "facilityId-materialCategoryId"
  const [facilityId, materialCategoryId] = id?.split("-") || [];

  const [showIncrementModal, setShowIncrementModal] = useState(false);
  const [showDecrementModal, setShowDecrementModal] = useState(false);
  const [amount, setAmount] = useState("");

  // TanStack Query - fetch material inventory data
  const { data: material, isLoading, isError } = useMaterialInventory(
    facilityId,
    materialCategoryId
  );

  // Handle error
  useEffect(() => {
    if (isError) {
      Swal.fire({ icon: "error", title: "ไม่สามารถโหลดข้อมูลได้", confirmButtonColor: "#1e3a8a" });
      navigate("/facility/staff/materials");
    }
  }, [isError, navigate]);

  // TanStack Query mutations
  const incrementMaterialMutation = useIncrementMaterialQuantity({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "เพิ่มจำนวนสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      setShowIncrementModal(false);
      setAmount("");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถเพิ่มจำนวนได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const decrementMaterialMutation = useDecrementMaterialQuantity({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "ลดจำนวนสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      setShowDecrementModal(false);
      setAmount("");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถลดจำนวนได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const handleIncrement = () => {
    const amountInt = parseInt(amount);
    if (!amount || amountInt <= 0) {
      Swal.fire({ icon: "error", title: "กรุณกรอกจำนวนที่มากกว่า 0", confirmButtonColor: "#1e3a8a" });
      return;
    }
    incrementMaterialMutation.mutate({
      facilityId,
      materialCategoryId,
      amount: amountInt
    });
  };

  const handleDecrement = () => {
    const amountInt = parseInt(amount);
    if (!amount || amountInt <= 0) {
      Swal.fire({ icon: "error", title: "กรุณกรอกจำนวนที่มากกว่า 0", confirmButtonColor: "#1e3a8a" });
      return;
    }
    decrementMaterialMutation.mutate({
      facilityId,
      materialCategoryId,
      amount: amountInt
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="mt-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat("th-TH").format(price);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
        <button
          onClick={() => navigate("/facility/staff/materials")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <Package className="text-[#eab308]" size={28} />
            จัดการวัสดุ
          </h1>
          <p className="text-gray-500 mt-1 text-sm">ดูและปรับจำนวนวัสดุในระบบ</p>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 space-y-6">
          {/* ข้อมูลวัสดุ (Read-only) */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
              ข้อมูลวัสดุ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ชื่อวัสดุ
                </label>
                <input
                  type="text"
                  value={material?.material?.name || ""}
                  disabled
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  หน่วย
                </label>
                <input
                  type="text"
                  value={material?.material?.unit || ""}
                  disabled
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ราคาต่อหน่วย (บาท)
                </label>
                <input
                  type="text"
                  value={
                    material?.material?.price
                      ? `${formatPrice(material.material.price)} บาท`
                      : "-"
                  }
                  disabled
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  จำนวนคงเหลือ
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={`${material?.quantity || 0} ${material?.material?.unit || ""}`}
                    disabled
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm cursor-not-allowed font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions: +/- */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
            <h4 className="text-sm font-semibold text-[#1e3a8a] mb-3 flex items-center gap-2">
              <Package size={16} />
              ปรับจำนวน
            </h4>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowIncrementModal(true)}
                className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Plus size={18} />
                เพิ่มจำนวน
              </button>
              <button
                type="button"
                onClick={() => setShowDecrementModal(true)}
                className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Minus size={18} />
                ลดจำนวน
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              กดปุ่มเพื่อเพิ่มหรือลดจำนวน (เช่น เพิ่ม 5 ชิ้น, ลด 2 ชิ้น)
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200 rounded-b-lg">
          <button
            type="button"
            onClick={() => navigate("/facility/staff/materials")}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium text-sm flex items-center gap-2 transition-colors"
          >
            <X size={18} />
            ปิดหน้าต่าง
          </button>
        </div>
      </div>

      {/* Increment Modal */}
      {showIncrementModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 bg-black/90 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Plus className="text-green-600" size={24} />
                เพิ่มจำนวนวัสดุ
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {material?.material?.name} (คงเหลือ {material?.quantity}{" "}
                {material?.material?.unit})
              </p>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  จำนวนที่ต้องการเพิ่ม
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  placeholder="ระบุจำนวน"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-1">
                  หลังจากเพิ่ม: {material?.quantity} + {amount || 0} ={" "}
                  {(material?.quantity || 0) + (parseInt(amount) || 0)}{" "}
                  {material?.material?.unit}
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowIncrementModal(false);
                    setAmount("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium text-sm transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleIncrement}
                  disabled={incrementMaterialMutation.isPending || !amount}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {incrementMaterialMutation.isPending
                    ? "กำลังบันทึก..."
                    : "ยืนยัน"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decrement Modal */}
      {showDecrementModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 bg-black/90 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Minus className="text-orange-600" size={24} />
                ลดจำนวนวัสดุ
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {material?.material?.name} (คงเหลือ {material?.quantity}{" "}
                {material?.material?.unit})
              </p>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  จำนวนที่ต้องการลด
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  placeholder="ระบุจำนวน"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-1">
                  หลังจากลด: {material?.quantity} - {amount || 0} ={" "}
                  {(material?.quantity || 0) - (parseInt(amount) || 0)}{" "}
                  {material?.material?.unit}
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDecrementModal(false);
                    setAmount("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium text-sm transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleDecrement}
                  disabled={decrementMaterialMutation.isPending || !amount}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {decrementMaterialMutation.isPending
                    ? "กำลังบันทึก..."
                    : "ยืนยัน"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditMaterialInventory;
