import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Layers, X } from "lucide-react";
import Swal from "sweetalert2";
import { useEquipmentCategory, useUpdateEquipmentCategory } from "../hooks/use-equipment-category";
import { useEquipmentTypes } from "../../equipment-type/hooks/use-equipment-type";
import EquipmentTypeSelectorModal from "../../../components/EquipmentTypeSelectorModal";

function EditEquipmentCategory() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch equipment category by ID
  const { data: category, isLoading, isError } = useEquipmentCategory(id);
  const { data: types } = useEquipmentTypes();

  const updateCategory = useUpdateEquipmentCategory({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขหมวดรายการย่อยสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/central/admin/equipment-categories");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขหมวดรายการย่อยได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const [formData, setFormData] = useState({
    typeId: "",
    code: "",
    name: "",
    unit: "",
  });

  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);

  // Get selected type object
  const selectedType = types?.find((t) => t.id === parseInt(formData.typeId));

  // Handle type selection from modal
  const handleTypeSelect = (type) => {
    setFormData({ ...formData, typeId: type.id.toString() });
  };

  // Update form data when category data is loaded
  useEffect(() => {
    if (category) {
      setFormData({
        typeId: category.typeId?.toString() || "",
        code: category.code?.toString() || "",
        name: category.name || "",
        unit: category.unit || "",
      });
    }
  }, [category]);

  // Handle error
  useEffect(() => {
    if (isError) {
      Swal.fire({ icon: "error", title: "ไม่สามารถโหลดข้อมูลได้", confirmButtonColor: "#1e3a8a" });
      navigate("/central/admin/equipment-categories");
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
      alertWarning("กรุณากรอกชื่อหมวดรายการย่อย");
      return;
    }
    if (!formData.code.trim()) {
      alertWarning("กรุณากรอกรหัส");
      return;
    }
    if (!formData.unit.trim()) {
      alertWarning("กรุณากรอกหน่วยนับ");
      return;
    }
    if (!formData.typeId) {
      alertWarning("กรุณาเลือกประเภท");
      return;
    }

    // Convert code to number
    const dataToSubmit = {
      typeId: formData.typeId,
      code: parseInt(formData.code),
      name: formData.name,
      unit: formData.unit,
    };

    updateCategory.mutate({ id, data: dataToSubmit });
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
            แก้ไขรายการ
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            แก้ไขข้อมูลรายการครุภัณฑ์/วัสดุ
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="space-y-4">
          {/* หมวดรายการหลัก (แถวที่ 1) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              หมวดรายการหลัก <span className="text-red-500">*</span>
            </label>
            <div
              onClick={() => setIsTypeModalOpen(true)}
              className={`
                relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] group
                ${formData.typeId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
              `}
            >
              {selectedType ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block px-2 py-0.5 bg-[#1e3a8a]/10 text-[#1e3a8a] rounded text-xs font-mono font-medium">
                        {selectedType.code || "-"}
                      </span>
                      <p className="font-semibold text-gray-900">{selectedType.name}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-gray-400">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span>คลิกเพื่อเลือกหมวดรายการหลัก...</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {formData.typeId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData({ ...formData, typeId: "" });
                    }}
                    className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                    title="ล้างข้อมูล"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {!formData.typeId && (
                  <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                    ค้นหา
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              เลือกหมวดรายการหลัก เช่น ครุภัณฑ์วิทยาศาสตร์และการแพทย์
            </p>
          </div>

          {/* รหัส (แถวที่ 2) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              รหัส (Code) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="เช่น 318, 319, 320"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              รหัสตัวเลขสำหรับระบบ (ตัวอย่าง: 318, 319, 320)
            </p>
          </div>

          {/* ชื่อหมวดรายการย่อย (แถวที่ 3) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              ชื่อหมวดรายการย่อย <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="เช่น Wheel chair พับได้ปรับได้"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              ชื่อรายการครุภัณฑ์/วัสดุ เช่น Wheel chair พับได้ปรับได้
            </p>
          </div>

          {/* หน่วยนับ (แถวที่ 4) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              หน่วยนับ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              placeholder="เช่น คัน, เครื่อง, ชิ้น"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              หน่วยนับ เช่น คัน, เครื่อง, ชิ้น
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
            disabled={updateCategory.isPending}
            className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={16} />
            {updateCategory.isPending ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
          </button>
        </div>
      </div>

      {/* Equipment Type Selector Modal */}
      <EquipmentTypeSelectorModal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        onSelect={handleTypeSelect}
        selectedId={formData.typeId ? parseInt(formData.typeId) : null}
        types={types || []}
      />
    </div>
  );
}

export default EditEquipmentCategory;
