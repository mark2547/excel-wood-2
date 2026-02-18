import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Swal from "sweetalert2";
import { useEquipmentType, useUpdateEquipmentType } from "../hooks/use-equipment-type";

function EditEquipmentType() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch equipment type by ID
  const { data: equipmentType, isLoading, isError } = useEquipmentType(id);

  const updateType = useUpdateEquipmentType({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขหมวดรายการหลักสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/central/admin/equipment-types");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขหมวดรายการหลักได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const [formData, setFormData] = useState({
    name: "",
  });

  // Update form data when equipment type data is loaded
  useEffect(() => {
    if (equipmentType) {
      setFormData({
        name: equipmentType.name || "",
      });
    }
  }, [equipmentType]);

  // Handle error
  useEffect(() => {
    if (isError) {
      Swal.fire({ icon: "error", title: "ไม่สามารถโหลดข้อมูลได้", confirmButtonColor: "#1e3a8a" });
      navigate("/central/admin/equipment-types");
    }
  }, [isError, navigate]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="mt-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alertWarning("กรุณากรอกชื่อหมวดรายการหลัก");
      return;
    }

    const dataToSubmit = {
      name: formData.name,
    };

    updateType.mutate({ id, data: dataToSubmit });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            แก้ไขหมวดรายการหลัก
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            แก้ไขข้อมูลหมวดรายการหลักครุภัณฑ์/วัสดุ
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              ชื่อหมวดรายการหลัก <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="เช่น ครุภัณฑ์"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              ชื่อหมวดรายการหลัก เช่น ครุภัณฑ์, วัสดุ
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSubmit}
            disabled={updateType.isPending}
            className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            {updateType.isPending ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditEquipmentType;
