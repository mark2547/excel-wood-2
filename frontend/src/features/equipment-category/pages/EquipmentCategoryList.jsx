import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Package,
} from "lucide-react";
import { useEquipmentCategories } from "../hooks/use-equipment-category";

function EquipmentCategoryList() {
  const navigate = useNavigate();
  const { data: categories, isLoading } = useEquipmentCategories();

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <Package className="text-[#eab308]" size={28} />
            จัดการหมวดรายการย่อยครุภัณฑ์
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            จัดการหมวดรายการย่อยครุภัณฑ์ในระบบ
          </p>
        </div>
        <button
          onClick={() => navigate("/central/admin/equipment-categories/create")}
          className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          เพิ่มหมวดรายการย่อย
        </button>
      </div>

      {/* Categories Table */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        </div>
      ) : !categories || categories.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
          <div className="flex flex-col items-center justify-center text-gray-500">
            <Package size={48} className="text-gray-300 mb-3" />
            <p className="text-lg font-medium text-gray-600">
              ไม่พบข้อมูล
            </p>
            <p className="text-sm text-gray-500 mt-1">
              เริ่มต้นเพิ่มหมวดรายการย่อยโดยกดปุ่มด้านบน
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
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    รหัส
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    ชื่อหมวดรายการย่อย
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    หมวดรายการหลัก
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider border-r border-gray-200">
                    จำนวนครุภัณฑ์
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-32">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {categories.map((category, index) => (
                  <tr
                    key={category.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 border-r border-gray-200">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm border-r border-gray-200">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-mono font-medium bg-gray-100 text-gray-700">
                        {category.code || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">
                      {category.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-gray-200">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                        {category.type?.name || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center border-r border-gray-200">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {category._count?.equipments || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => navigate(`/central/admin/equipment-categories/edit/${category.id}`)}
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

export default EquipmentCategoryList;
