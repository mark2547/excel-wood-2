import { Edit2, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { confirmDanger } from "../../../libs/sweetalert.js";

/**
 * SelectedItemsTable - Data grid for selected equipment/materials
 *
 * @param {Array} items - Array of selected items { assignmentId, name, unit, quantity }
 * @param {string} type - 'equipment' | 'material'
 * @param {Function} onEdit - (index, newQuantity) => void
 * @param {Function} onDelete - (index) => void
 */
export default function SelectedItemsTable({ items, type, onEdit, onDelete }) {
  const handleEdit = async (index, currentQuantity) => {
    const { value: newQuantity } = await Swal.fire({
      title: "แก้ไขจำนวน",
      input: "number",
      inputValue: currentQuantity,
      showCancelButton: true,
      confirmButtonText: "บันทึก",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#1e3a8a",
      inputValidator: (value) => {
        if (!value || value < 1) return "กรุณาระบุจำนวนอย่างน้อย 1";
      },
    });

    if (newQuantity) {
      onEdit(index, parseInt(newQuantity));
    }
  };

  const handleDelete = async (index) => {
    const result = await confirmDanger(
      "ยืนยันการลบรายการ?",
      "รายการที่ลบไปจะไม่สามารถกู้คืนได้"
    );

    if (result.isConfirmed) {
      onDelete(index);
    }
  };

  // Empty state
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="font-medium text-lg">ยังไม่ได้เลือกรายการ</p>
        <p className="text-sm mt-2">คลิกปุ่ม &quot;เพิ่มรายการ&quot; ด้านบนเพื่อเลือก{type === "equipment" ? "ครุภัณฑ์" : "วัสดุ"}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {type === "equipment" && (
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                รหัส
              </th>
            )}
            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
              รายการ
            </th>
            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
              หน่วย
            </th>
            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
              จำนวน
            </th>
            <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">
              จัดการ
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.map((item, index) => (
            <tr key={item.assignmentId} className="hover:bg-blue-50/30 transition-colors">
              {type === "equipment" && (
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono border-r border-gray-200">
                  {item.code || "-"}
                </td>
              )}
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">
                {item.name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 border-r border-gray-200">
                {item.unit}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#1e3a8a] border-r border-gray-200">
                {item.quantity}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-center">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleEdit(index, item.quantity)}
                    className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                    title="แก้ไขจำนวน"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                    title="ลบรายการ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
