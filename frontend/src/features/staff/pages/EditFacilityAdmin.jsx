import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, UserCog, X, PlusCircle } from "lucide-react";
import { useFacilities } from "../../facility/hooks/use-facility.js";
import { useUpdateFacilityAdmin, useFacilityAdmin } from "../hooks/use-facility-admin.js";
import { usePrefixes } from "../../../hooks/use-prefixes.js";
import FacilitySelectorModal from "../../../components/FacilitySelectorModal.jsx";
import Swal from "sweetalert2";

function EditFacilityAdmin() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [originalUsername, setOriginalUsername] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    fname: "",
    lname: "",
    phone: "",
    email: "",
    facilityId: "",
    isActive: true,
    prefixId: "",
  });
  const [isFacilityModalOpen, setIsFacilityModalOpen] = useState(false);

  // TanStack Query - ดึงข้อมูลคำนำหน้า
  const { data: prefixes = [] } = usePrefixes();

  // TanStack Query - ดึงข้อมูลหน่วยงาน
  const { data: facilitiesData } = useFacilities({ limit: 1000 });
  const facilities = facilitiesData?.data || [];

  // Use query hook for facility admin data
  const { data: adminData, isLoading } = useFacilityAdmin(id);

  // Use mutation hook with cache invalidation
  const updateMutation = useUpdateFacilityAdmin({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขข้อมูลผู้ดูแลระบบสำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/central/admin/facility-admins");
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขข้อมูลผู้ดูแลระบบได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  // Update form data when admin data is loaded
  useEffect(() => {
    if (adminData) {
      setFormData({
        username: adminData.username || "",
        password: "",
        confirmPassword: "",
        fname: adminData.fname || "",
        lname: adminData.lname || "",
        phone: adminData.phone || "",
        email: adminData.email || "",
        facilityId: adminData.facilityId || "",
        isActive: adminData.isActive !== undefined ? adminData.isActive : true,
        prefixId: adminData.prefixId || "",
      });
      setOriginalUsername(adminData.username || "");
    }
  }, [adminData]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    // For username: format to lowercase and remove invalid characters
    let processedValue = type === "checkbox" ? checked : value;
    if (name === "username" && value) {
      // Convert to lowercase and only allow letters, numbers, @, underscores, hyphens
      processedValue = value
        .toLowerCase()
        .replace(/[^a-z0-9_@-]/g, '');
    }

    // For phone: only allow digits, max 10 digits
    if (name === "phone" && value) {
      processedValue = value.replace(/[^0-9]/g, '').slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate password match if password is provided
    const newErrors = {};
    if (formData.password && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
      setErrors(newErrors);
      return;
    }

    const updateData = { ...formData };
    // ลบ password และ confirmPassword ถ้าไม่ได้กรอก
    if (!updateData.password) {
      delete updateData.password;
    }
    delete updateData.confirmPassword;

    updateMutation.mutate({ id, userData: updateData });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#1e3a8a]"></div>
        <p className="ml-4 text-[#1e3a8a] font-semibold">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
        <button
          onClick={() => navigate("/central/admin/facility-admins")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <UserCog className="text-[#eab308]" size={28} />
            แก้ไขผู้ดูแลระบบหน่วยบริการ
          </h1>
          <p className="text-gray-500 mt-1 text-sm">แก้ไขข้อมูลบัญชีผู้ดูแลระบบหน่วยบริการ</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md border-t-4 border-[#eab308]">
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* Login Information */}
            <div>
              <h2 className="text-lg font-semibold text-[#1e3a8a] mb-4 pb-2 border-b border-gray-100">
                ข้อมูลการเข้าสู่ระบบ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ชื่อผู้ใช้ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกชื่อผู้ใช้ภาษาอังกฤษ เช่น admin01"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    ใช้สำหรับเข้าสู่ระบบ • รองรับภาษาอังกฤษ (a-z), ตัวเลข (0-9), @, ขีด (-) และขีดล่าง (_) เท่านั้น
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    รหัสผ่านใหม่
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกรหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    เว้นว่างหากไม่ต้องการเปลี่ยนรหัสผ่าน
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ยืนยันรหัสผ่านใหม่
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-gray-50 border rounded-md text-sm focus:outline-none focus:ring-2 transition-all ${
                      errors.confirmPassword
                        ? 'border-red-500 focus:ring-red-600 focus:border-transparent'
                        : 'border-gray-300 focus:ring-[#1e3a8a] focus:border-transparent'
                    }`}
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  />
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h2 className="text-lg font-semibold text-[#1e3a8a] mb-4 pb-2 border-b border-gray-100">
                ข้อมูลส่วนตัว
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    คำนำหน้า
                  </label>
                  <select
                    name="prefixId"
                    value={formData.prefixId}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                  >
                    <option value="">-- เลือกคำนำหน้า --</option>
                    {prefixes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ชื่อ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fname"
                    value={formData.fname}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกชื่อ"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    นามสกุล <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="lname"
                    value={formData.lname}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกนามสกุล"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    เบอร์โทร
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกเบอร์โทร 10 หลัก"
                    maxLength={10}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    รองรับเฉพาะตัวเลข 0-9 เท่านั้น จำนวน 10 หลัก
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    อีเมล
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-all"
                    placeholder="กรอกอีเมล"
                  />
                </div>
              </div>
            </div>

            {/* Facility */}
            <div>
              <h2 className="text-lg font-semibold text-[#1e3a8a] mb-4 pb-2 border-b border-gray-100">
                หน่วยงาน
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    หน่วยงานที่ให้บริการ <span className="text-red-500">*</span>
                  </label>

                  {/* Trigger Button */}
                  <div
                    onClick={() => setIsFacilityModalOpen(true)}
                    className={`
                      relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] group
                      ${formData.facilityId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
                    `}
                  >
                    {formData.facilityId ? (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                          <UserCog className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {facilities.find(f => f.id === Number(formData.facilityId))?.name || ''}
                          </p>
                          <p className="text-xs text-gray-500">
                            {facilities.find(f => f.id === Number(formData.facilityId))?.amphoe?.name || ''}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-gray-400">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <PlusCircle className="w-5 h-5" />
                        </div>
                        <span>คลิกเพื่อเลือก รพ.สต....</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {formData.facilityId && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInputChange({ target: { name: 'facilityId', value: '' } });
                          }}
                          className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                          title="ล้างข้อมูล"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {!formData.facilityId && (
                        <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                          ค้นหา
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    * ค้นหาจากชื่อหน่วยงาน หรืออำเภอ
                  </p>
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <h2 className="text-lg font-semibold text-[#1e3a8a] mb-4 pb-2 border-b border-gray-100">
                สถานะการใช้งาน
              </h2>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-[#1e3a8a] focus:ring-[#1e3a8a] border-gray-300 rounded cursor-pointer"
                  id="isActive"
                />
                <label
                  htmlFor="isActive"
                  className="ml-2 block text-sm text-gray-700 cursor-pointer"
                >
                  เปิดใช้งาน
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/central/admin/facility-admins")}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-100 transition-colors"
              disabled={updateMutation.isPending}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-6 py-2 bg-[#1e3a8a] text-white rounded-md font-medium hover:bg-[#172554] transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {updateMutation.isPending ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
            </button>
          </div>
        </form>
      </div>

      <FacilitySelectorModal
        isOpen={isFacilityModalOpen}
        onClose={() => setIsFacilityModalOpen(false)}
        onSelect={(facility) => {
          handleInputChange({ target: { name: 'facilityId', value: facility.id.toString() } });
        }}
        selectedId={formData.facilityId ? Number(formData.facilityId) : null}
        facilities={facilities}
      />
    </div>
  );
}

export default EditFacilityAdmin;
