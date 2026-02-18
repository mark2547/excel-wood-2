import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  FolderTree,
} from "lucide-react";
import { useEquipmentTypes } from "../hooks/use-equipment-type";

function EquipmentTypeList() {
  const navigate = useNavigate();
  const { data: types, isLoading } = useEquipmentTypes();

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <FolderTree className="text-[#eab308]" size={28} />
            จัดการหมวดรายการหลักครุภัณฑ์
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            จัดการหมวดรายการหลักครุภัณฑ์ในระบบ
          </p>
        </div>
        <button
          onClick={() => navigate("/central/admin/equipment-types/create")}
          className="px-4 py-2 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] flex items-center gap-2"
        >
          <Plus size={18} />
          เพิ่มหมวดรายการหลัก
        </button>
      </div>

      {/* Types Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        </div>
      ) : !types || types.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
          <div className="flex flex-col items-center justify-center text-gray-500">
            <FolderTree size={48} className="text-gray-300 mb-3" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูล
            </p>
            <p className="text-sm text-gray-500 mt-1">
              เริ่มต้นเพิ่มหมวดรายการหลักโดยกดปุ่มด้านบน
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-20 border-r border-gray-200">
                    ลำดับ
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    ชื่อหมวดรายการหลัก
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    จำนวนรายการ
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {types.map((type, index) => (
                  <tr
                    key={type.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">
                      {type.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-gray-200">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {type._count?.categories || 0} รายการ
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => navigate(`/central/admin/equipment-types/edit/${type.id}`)}
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                          title="แก้ไข"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default EquipmentTypeList;
