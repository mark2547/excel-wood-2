import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Save, X, Plus, Minus } from "lucide-react";
import { useCreateOrUpdateMaterialInventory } from "../hooks/use-material-inventory.js";
import Swal from "sweetalert2";

function CreateMaterialInventory() {
  const navigate = useNavigate();

  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    unit: "",
    price: "",
    quantity: "",
  });

  const createMaterialMutation = useCreateOrUpdateMaterialInventory({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "เพิ่มวัสดุสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/facility/staff/materials/list");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถเพิ่มวัสดุได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate ข้อมูลจำเป็น
    if (
      !formData.name ||
      !formData.unit ||
      !formData.price ||
      !formData.quantity
    ) {
      Swal.fire({ icon: "error", title: "กรุณกรอกข้อมูลให้ครบถ้วน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    if (parseFloat(formData.price) < 0) {
      Swal.fire({ icon: "error", title: "ราคาต้องไม่ติดลบ", confirmButtonColor: "#1e3a8a" });
      return;
    }

    if (parseInt(formData.quantity) < 0) {
      Swal.fire({ icon: "error", title: "จำนวนต้องไม่ติดลบ", confirmButtonColor: "#1e3a8a" });
      return;
    }

    setIsCreating(true);
    try {
      const payload = {
        name: formData.name.trim(),
        unit: formData.unit.trim(),
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        action: "add",
      };

      createMaterialMutation.mutate(payload);
    } finally {
      setIsCreating(false);
    }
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
            เพิ่มวัสดุใหม่
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            ลงทะเบียนวัสดุใหม่เข้าระบบ
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* ข้อมวัสดุ */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                ข้อมวัสดุ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ชื่อวัสดุ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="ระบุชื่อวัสดุ (เช่น ผ้าก๊อซ)"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    หน่วย <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                    required
                    placeholder="ระบุหน่วย (เช่น ชิ้น, ห่อ, กล่อง)"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    ราคาต่อหน่วย (บาท) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    จำนนน <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="1"
                    placeholder="0"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Important Notice */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
              <div className="flex">
                <svg
                  className="h-5 w-5 text-blue-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 -1 1h-1z"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-blue-800">
                  📋 การเพิ่มวัสดุซ้ำ
                </h3>
                <div className="mt-2 text-sm text-blue-700 space-y-1">
                  <p>
                    ระบบจะตรวจสอบจาก <strong>ชื่อ + หน่วย + ราคา</strong>{" "}
                    ว่ามีในระบบแล้วหรือไม่
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                    <li>
                      ถ้าเจอวัสดุเดิม (ชื่อ + หน่วย + ราคา เหมือนกัน) → ระบบจะ
                      <strong>เพิ่มจำนวนสต็อกสะสะสมหรือ</strong>
                    </li>
                    <li>
                      ตัวอย่าง: มี "ผ้าก๊อซ" 50 บาท อยู่ 10 ชิ้น → เพิ่มอีก 5
                      ชิ้น → รวมเป็น 15 ชิ้น
                    </li>
                    <li>
                      ถ้าราคาต่างกัน → จะสร้างเป็นรายการใหม่
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-200 rounded-b-lg">
            <button
              type="button"
              onClick={() => navigate("/facility/staff/materials/list")}
              className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium text-sm flex items-center gap-2 transition-colors"
              disabled={isCreating}
            >
              <X size={18} />
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] shadow-sm font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              {isCreating ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateMaterialInventory;
