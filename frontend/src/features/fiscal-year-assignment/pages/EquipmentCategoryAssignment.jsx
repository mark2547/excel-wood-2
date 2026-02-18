import { useState } from "react";
import {
  Calendar,
  FolderTree,
  DollarSign,
  Plus,
  Save,
  Edit2,
  Trash2,
  XCircle,
  X,
} from "lucide-react";
import {
  useFiscalYearEquipmentAssignments,
  useCreateFiscalYearEquipmentAssignment,
  useUpdateFiscalYearEquipmentAssignment,
  useDeleteFiscalYearEquipmentAssignment,
} from "../hooks/use-fiscal-year-equipment-assignment.js";
import { useFiscalYears } from "../hooks/use-fiscal-year.js";
import { useEquipmentCategories } from "../../../features/equipment-category/hooks/use-equipment-category.js";
import FiscalYearSelectorModal from "../components/FiscalYearSelectorModal.jsx";
import EquipmentCategorySelectorModal from "../components/EquipmentCategorySelectorModal.jsx";
import { confirmDanger } from "../../../libs/sweetalert.js";

import Swal from "sweetalert2";
export default function EquipmentCategoryAssignment() {
  const [formData, setFormData] = useState({
    fiscalYearId: null,
    equipmentCategoryId: null,
    price: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isFiscalYearModalOpen, setIsFiscalYearModalOpen] = useState(false);
  const [isEquipmentCategoryModalOpen, setIsEquipmentCategoryModalOpen] =
    useState(false);

  const { data: fiscalYears = [] } = useFiscalYears();
  const { data: equipmentCategories = [] } = useEquipmentCategories();
  const { data: response = {}, isLoading } =
    useFiscalYearEquipmentAssignments(
      {
        fiscalYearId: formData.fiscalYearId,
      },
      {
        enabled: !!formData.fiscalYearId,
      },
    );
  const assignments = response?.data || [];

  const createMutation = useCreateFiscalYearEquipmentAssignment({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "บันทึกสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      resetFormAfterCreate();
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.response?.data?.error || err.message || "ไม่สามารถบันทึกได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const updateMutation = useUpdateFiscalYearEquipmentAssignment({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      resetForm();
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const deleteMutation = useDeleteFiscalYearEquipmentAssignment({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "ลบสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถลบได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.fiscalYearId ||
      !formData.equipmentCategoryId ||
      !formData.price
    ) {
      Swal.fire({ icon: "error", title: "กรุณาระบุข้อมูลให้ครบถ้วน", confirmButtonColor: "#1e3a8a" });
      return;
    }
    const data = {
      fiscalYearId: formData.fiscalYearId,
      equipmentCategoryId: formData.equipmentCategoryId,
      price: parseFloat(formData.price),
    };
    if (isEditing) {
      updateMutation.mutate({ id: editId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.id);
    setFormData({
      fiscalYearId: item.fiscalYear.id,
      equipmentCategoryId: item.equipmentCategory.id,
      price: item.price.toString(),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const result = await confirmDanger(
      "ยืนยันการลบรายการ?",
      "ข้อมูลที่ลบไปแล้วจะไม่สามารถกู้คืนได้",
    );
    if (result.isConfirmed) {
      deleteMutation.mutate(id, {
        onSuccess: () => {
          if (isEditing && editId === id) resetForm();
        },
      });
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData((prev) => ({
      ...prev,
      equipmentCategoryId: null,
      price: "",
    }));
  };
  const resetFormAfterCreate = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData((prev) => ({
      ...prev,
      equipmentCategoryId: null,
      price: "",
    }));
  };

  const getFiscalYearName = (id) => {
    const fiscalYear = fiscalYears.find((fy) => fy.id === id);
    return fiscalYear?.year || "";
  };

  const getEquipmentCategoryName = (id) => {
    const category = equipmentCategories.find((cat) => cat.id === id);
    return category?.name || "";
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <Calendar className="w-8 h-8 text-[#eab308]" />
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a]">
            กำหนดรายการครุภัณฑ์ที่ รพสต ขอได้ตามปีงบประมาณ
          </h1>
          <p className="text-sm text-gray-500">
            เลือกหมวดรายการครุภัณฑ์และกำหนดราคาที่ รพสต
            จะใช้ในการบริการประชาชนปีงบประมาณนั้นๆ
          </p>
        </div>
      </div>

      <div
        className={`p-6 rounded-lg shadow-md border transition-all ${
          isEditing
            ? "bg-orange-50 border-orange-200"
            : "bg-white border-gray-200"
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          {isEditing ? (
            <Edit2 className="w-5 h-5 text-orange-500" />
          ) : (
            <Plus className="w-5 h-5 text-[#1e3a8a]" />
          )}
          <h3
            className={`font-bold ${
              isEditing ? "text-orange-700" : "text-gray-700"
            }`}
          >
            {isEditing ? "แก้ไขรายการ" : "เพิ่มรายการใหม่"}
          </h3>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col lg:flex-row gap-4 items-end"
        >
          <div className="w-full lg:w-1/4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ปีงบประมาณ <span className="text-red-500">*</span>
            </label>
            <div
              onClick={() => setIsFiscalYearModalOpen(true)}
              className={`relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] ${
                formData.fiscalYearId
                  ? "bg-blue-50 border-[#1e3a8a]"
                  : "bg-white border-gray-300"
              }`}
            >
              {formData.fiscalYearId ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <span className="font-semibold">
                    {getFiscalYearName(formData.fiscalYearId)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-gray-400">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <span>คลิกเพื่อเลือก...</span>
                </div>
              )}
              {formData.fiscalYearId && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFormData((prev) => ({ ...prev, fiscalYearId: null }));
                  }}
                  className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="w-full lg:w-auto lg:flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              หมวดรายการย่อย <span className="text-red-500">*</span>
            </label>
            <div
              onClick={() => setIsEquipmentCategoryModalOpen(true)}
              className={`relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] ${
                formData.equipmentCategoryId
                  ? "bg-blue-50 border-[#1e3a8a]"
                  : "bg-white border-gray-300"
              }`}
            >
              {formData.equipmentCategoryId ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <span className="font-semibold">
                    {getEquipmentCategoryName(formData.equipmentCategoryId)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-gray-400">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <FolderTree className="w-5 h-5" />
                  </div>
                  <span>คลิกเพื่อเลือก...</span>
                </div>
              )}
              {formData.equipmentCategoryId && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFormData((prev) => ({
                      ...prev,
                      equipmentCategoryId: null,
                    }));
                  }}
                  className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="w-full lg:w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ราคา (บาท) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, price: e.target.value }))
                }
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              />
            </div>
          </div>

          <div className="flex gap-2 w-full lg:w-auto">
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                ยกเลิก
              </button>
            )}
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className={`flex-1 lg:flex-none px-6 py-2.5 rounded-lg text-white font-medium flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 ${
                isEditing
                  ? "bg-orange-500 hover:bg-orange-600"
                  : "bg-[#1e3a8a] hover:bg-[#172554]"
              }`}
            >
              {createMutation.isPending || updateMutation.isPending
                ? "กำลังบันทึก..."
                : isEditing
                  ? [<Save key="save" className="w-4 h-4" />, "บันทึกแก้ไข"]
                  : [<Plus key="plus" className="w-4 h-4" />, "เพิ่มข้อมูล"]}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden relative">
        {/* Loading overlay for table */}
        {isLoading && assignments.length > 0 && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
              <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                กำลังโหลด...
              </p>
            </div>
          </div>
        )}

        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">รายการทั้งหมด</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase w-20 border-r border-gray-200">
                  ลำดับ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  ปีงบประมาณ
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  หมวดรายการย่อย
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase border-r border-gray-200">
                  ราคา
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase w-32">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && assignments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
                      <p className="mt-2 text-sm text-[#1e3a8a] font-medium">
                        กำลังโหลดข้อมูล...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : assignments.length > 0 ? (
                assignments.map((item, index) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-blue-50/30 transition-colors ${
                      editId === item.id ? "bg-orange-50/50" : ""
                    }`}
                  >
                    <td className="px-6 py-4 text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 border-r border-gray-200">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {item.fiscalYear.year}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 border-r border-gray-200">
                      {item.equipmentCategory.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium border-r border-gray-200">
                      {item.price.toLocaleString("th-TH")} บาท
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEditClick(item)}
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md"
                          title="แก้ไข"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md"
                          title="ลบ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    ยังไม่มีข้อมูล
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FiscalYearSelectorModal
        isOpen={isFiscalYearModalOpen}
        onClose={() => setIsFiscalYearModalOpen(false)}
        onSelect={(fy) =>
          setFormData((prev) => ({ ...prev, fiscalYearId: fy.id }))
        }
        selectedId={formData.fiscalYearId}
      />

      <EquipmentCategorySelectorModal
        isOpen={isEquipmentCategoryModalOpen}
        onClose={() => setIsEquipmentCategoryModalOpen(false)}
        onSelect={(cat) =>
          setFormData((prev) => ({ ...prev, equipmentCategoryId: cat.id }))
        }
        selectedId={formData.equipmentCategoryId}
      />
    </div>
  );
}
