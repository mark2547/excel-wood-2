import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Swal from "sweetalert2";
import { useCreateEquipmentType } from "../hooks/use-equipment-type";

function CreateEquipmentType() {
  const navigate = useNavigate();
  const createType = useCreateEquipmentType();

  const [formData, setFormData] = useState({
    name: "",
  });

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกชื่อหมวดรายการหลัก",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    const dataToSubmit = {
      name: formData.name,
    };

    createType.mutate(dataToSubmit, {
      onSuccess: () => {
        Swal.fire({
          icon: "success",
          title: "สร้างหมวดรายการหลักสำเร็จ",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
        });
        navigate("/central/admin/equipment-types");
      },
      onError: (err) => {
        console.log(err.response?.data?.message);
        Swal.fire({
          icon: "error",
          title: err.response?.data?.message || err.message || "ไม่สามารถสร้างหมวดรายการหลักได้",
          confirmButtonColor: "#1e3a8a",
        });
      },
    });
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
            เพิ่มหมวดรายการหลัก
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            สร้างหมวดรายการหลักใหม่สำหรับครุภัณฑ์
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
              ชื่อหมวดรายการหลัก เช่น ครุภัณฑ์วิทยาศาสตร์และการแพทย์
            </p>
          </div>

          {/* <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              รหัส (Code)
            </label>
            <input
              type="number"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="เช่น 100, 200, 300"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              รหัสตัวเลขสำหรับระบบ (เช่น 100, 200, 300)
            </p>
          </div> */}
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
            disabled={createType.isPending}
            className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            {createType.isPending ? "กำลังบันทึก..." : "สร้างหมวดรายการหลัก"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateEquipmentType;
