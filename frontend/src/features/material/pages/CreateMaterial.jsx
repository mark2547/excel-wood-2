import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Save, X } from "lucide-react";
import { useCreateMaterial } from "../hooks/use-material";
import Swal from "sweetalert2";

function CreateMaterial() {
  const navigate = useNavigate();

  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    unit: "",
  });

  const createMaterialMutation = useCreateMaterial({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "เพิ่มวัสดุสำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
      navigate("/central/admin/materials");
    },
    onError: (err) => {
      Swal.fire({
        icon: "error",
        title: err.response?.data?.message || err.message || "ไม่สามารถเพิ่มวัสดุได้",
        confirmButtonColor: "#1e3a8a",
      });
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

    // Validate required fields
    if (!formData.name || !formData.unit) {
      Swal.fire({
        icon: "error",
        title: "กรุณกรอกข้อมูลให้ครบถ้วน",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    setIsCreating(true);
    try {
      const payload = {
        name: formData.name.trim(),
        unit: formData.unit.trim(),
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
          onClick={() => navigate("/central/admin/materials")}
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
            {/* Material Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                ข้อมูลวัสดุ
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
                    placeholder="ระบุชื่อวัสดุ (เช่น ไม้เท้า 3 ขา )"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    หน่วย <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                    required
                    placeholder="ระบุหน่วย (เช่น กล่อง อัน คู่ ชิ้น)"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-200 rounded-b-lg">
            <button
              type="button"
              onClick={() => navigate("/central/admin/materials")}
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

export default CreateMaterial;
