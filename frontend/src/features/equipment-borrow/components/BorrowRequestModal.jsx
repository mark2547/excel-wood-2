import { useState } from "react";
import { X } from "lucide-react";

export default function BorrowRequestModal({
  isOpen,
  onClose,
  onSubmit,
  equipmentData = []
}) {
  const [formData, setFormData] = useState({
    requester: "",
    equipmentCategoryId: "",
    quantity: 1,
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.requester || !formData.equipmentCategoryId) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    const selectedEquipment = equipmentData.find(
      (eq) => eq.equipmentCategoryId === parseInt(formData.equipmentCategoryId)
    );

    onSubmit({
      requester: formData.requester,
      equipmentName: selectedEquipment?.equipmentCategory?.name || "",
      quantity: parseInt(formData.quantity),
      equipmentCategoryId: formData.equipmentCategoryId,
    });

    // Reset form
    setFormData({
      requester: "",
      equipmentCategoryId: "",
      quantity: 1,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 z-10">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-bold text-gray-900">
            เพิ่มรายการร้องขอยืมครุภัณฑ์
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Requester Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ชื่อผู้ร้องขอ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="requester"
              value={formData.requester}
              onChange={handleChange}
              placeholder="ระบุชื่อผู้ร้องขอ"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
              required
            />
          </div>

          {/* Equipment Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              รายการครุภัณฑ์ <span className="text-red-500">*</span>
            </label>
            <select
              name="equipmentCategoryId"
              value={formData.equipmentCategoryId}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
              required
            >
              <option value="">เลือกรายการครุภัณฑ์</option>
              {equipmentData.map((item) => (
                <option
                  key={item.equipmentCategoryId}
                  value={item.equipmentCategoryId}
                >
                  {item.equipmentCategory?.name} (คงเหลือ: {item.allocatedQuantity} {item.equipmentCategory?.unit})
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              จำนวน <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] transition-colors font-medium"
            >
              เพิ่มรายการ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
