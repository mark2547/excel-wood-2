import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, Pencil, Save, X } from "lucide-react";
import { useMaterial, useUpdateMaterial } from "../hooks/use-material";
import Swal from "sweetalert2";

function EditMaterial() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [isUpdating, setIsUpdating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    unit: "",
  });

  // TanStack Query - fetch material data
  const { data: material, isLoading, isError } = useMaterial(id);

  // Update form data when material data is loaded
  useEffect(() => {
    if (material) {
      setFormData({
        name: material.name || "",
        unit: material.unit || "",
      });
    }
  }, [material]);

  // Handle error
  useEffect(() => {
    if (isError) {
      Swal.fire({ icon: "error", title: "ไม่สามารถโหลดข้อมูลได้", confirmButtonColor: "#1e3a8a" });
      navigate("/central/admin/materials");
    }
  }, [isError, navigate]);

  // TanStack Query mutation
  const updateMaterialMutation = useUpdateMaterial({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขวัสดุสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/central/admin/materials");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขวัสดุได้", confirmButtonColor: "#1e3a8a" });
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

    if (!formData.name || !formData.unit) {
      Swal.fire({ icon: "error", title: "กรุณกรอกข้อมูลให้ครบถ้วน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    setIsUpdating(true);
    try {
      const payload = {
        name: formData.name.trim(),
        unit: formData.unit.trim(),
      };

      updateMaterialMutation.mutate({
        id,
        materialData: payload
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="mt-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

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
            <Pencil className="text-[#eab308]" size={28} />
            แก้ไขวัสดุ
          </h1>
          <p className="text-gray-500 mt-1 text-sm">ปรับปรุงข้อมูลวัสดุในระบบ</p>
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
                    placeholder="ระบุชื่อวัสดุ (เช่น กล่องทุเรียน)"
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
                    placeholder="ระบุหน่วย (เช่น กล่อง, ขวด, หลอด)"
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
              disabled={isUpdating}
            >
              <X size={18} />
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] shadow-sm font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              {isUpdating ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditMaterial;
