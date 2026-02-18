import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, User, Loader2, MapPin, X } from "lucide-react";
import { useMember, useUpdateMember } from "../hooks/use-member";
import { usePrefixes } from "@/hooks/use-prefixes";
import { useSexes } from "@/hooks/use-sexes";
import { useAmphoes } from "@/hooks/use-amphoes";
import { useTambons } from "@/hooks/use-tambon";
import { useVillages } from "@/hooks/use-village";
import AmphoeSelectorModal from "@/components/AmphoeSelectorModal";
import TambonSelectorModal from "@/components/TambonSelectorModal";
import VillageSelectorModal from "@/components/VillageSelectorModal";
import Swal from "sweetalert2";

export default function EditMember() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  // Redirect if no id provided
  if (!id) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-500">ไม่พบรหัสประชากร</p>
          <button
            onClick={() => navigate("/facility/staff/members")}
            className="mt-4 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg"
          >
            กลับไปหน้ารายชื่อประชากร
          </button>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    citizenId: "",
    prefixId: "",
    firstName: "",
    lastName: "",
    phone: "",
    birthDate: "",
    sexId: "",
    moo: "",
    alley: "",
    road: "",
    provinceId: "",
    amphoeId: "",
    tambonId: "",
    villageId: "",
  });

  const [showAmphoeModal, setShowAmphoeModal] = useState(false);
  const [showTambonModal, setShowTambonModal] = useState(false);
  const [showVillageModal, setShowVillageModal] = useState(false);

  // Hooks - same pattern as EditFacility
  const { data: member, isLoading: isLoadingMember } = useMember(id);
  const { data: prefixes = [] } = usePrefixes();
  const { data: sexes = [] } = useSexes();
  const { data: amphoes = [] } = useAmphoes();
  const { data: tambons = [] } = useTambons(formData.amphoeId);
  const { data: villages = [] } = useVillages({ tambonId: formData.tambonId });

  // Get selected names for display - use loose equality for type safety
  const selectedAmphoe = amphoes.find((a) => a.id == formData.amphoeId);
  const selectedTambon = tambons.find((t) => t.id == formData.tambonId);
  const selectedVillage = villages.find((v) => v.id == formData.villageId);

  // Populate form when member data loads
  useEffect(() => {
    if (member?.data) {
      const memberData = member.data;
      setFormData({
        citizenId: memberData.citizenId || "",
        prefixId: memberData.prefixId?.toString() || "",
        firstName: memberData.firstName || "",
        lastName: memberData.lastName || "",
        phone: memberData.phone || "",
        birthDate: memberData.birthDate ? memberData.birthDate.split("T")[0] : "",
        sexId: memberData.sexId?.toString() || "",
        moo: memberData.moo || "",
        alley: memberData.alley || "",
        road: memberData.road || "",
        provinceId: memberData.province?.id?.toString() || "",
        amphoeId: memberData.amphoe?.id?.toString() || "",
        tambonId: memberData.tambon?.id?.toString() || "",
        villageId: memberData.village?.id?.toString() || "",
      });
    }
  }, [member]);

  const updateMember = useUpdateMember({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "แก้ไขข้อมูลประชากรสำเร็จ",
        text: "แก้ไขข้อมูลประชากรเรียบร้อยแล้ว",
        confirmButtonColor: "#1e3a8a",
      }).then(() => {
        navigate("/facility/staff/members");
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "แก้ไขข้อมูลประชากรไม่สำเร็จ",
        text: error.response?.data?.message || "เกิดข้อผิดพลาด",
      });
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    // For citizenId: only allow digits, max 13 digits
    if (name === "citizenId") {
      processedValue = value.replace(/[^0-9]/g, "").slice(0, 13);
    }

    // For phone: only allow digits, max 10 digits
    if (name === "phone") {
      processedValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAmphoeSelect = (amphoe) => {
    handleChange("amphoeId", amphoe.id);
    // Reset dependent fields
    handleChange("tambonId", "");
    handleChange("villageId", "");
    setShowAmphoeModal(false);
  };

  const handleTambonSelect = (tambon) => {
    handleChange("tambonId", tambon.id);
    // Reset dependent field
    handleChange("villageId", "");
    setShowTambonModal(false);
  };

  const handleVillageSelect = (village) => {
    handleChange("villageId", village.id);
    setShowVillageModal(false);
  };

  const validate = () => {
    if (!formData.citizenId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกเลขบัตรประชาชน",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!/^\d{13}$/.test(formData.citizenId)) {
      Swal.fire({
        icon: "warning",
        title: "เลขบัตรประชาชนไม่ถูกต้อง",
        text: "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.prefixId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกคำนำหน้า",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.firstName) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกชื่อ",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.lastName) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกนามสกุล",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.sexId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกเพศ",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.amphoeId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกอำเภอ",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.tambonId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกตำบล",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (!formData.villageId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกหมู่บ้าน",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const dataToSubmit = {
      citizenId: formData.citizenId || null,
      prefixId: formData.prefixId || null,
      firstName: formData.firstName || null,
      lastName: formData.lastName || null,
      phone: formData.phone || null,
      birthDate: formData.birthDate || null,
      sexId: formData.sexId || null,
      moo: formData.moo || null,
      alley: formData.alley || null,
      road: formData.road || null,
      provinceId: formData.provinceId || null,
      amphoeId: formData.amphoeId || null,
      tambonId: formData.tambonId || null,
      villageId: formData.villageId || null,
    };

    updateMember.mutate({
      id,
      data: dataToSubmit,
    });
  };

  if (isLoadingMember) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="animate-spin text-[#1e3a8a] mx-auto" size={40} />
          <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
        <button
          onClick={() => navigate("/facility/staff/members")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <User className="text-[#eab308]" size={28} />
            แก้ไขข้อมูลประชากร
          </h1>
          <p className="text-gray-500 mt-1 text-sm">แก้ไขข้อมูลส่วนตัวและที่อยู่ของประชากร</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white border border-gray-200 p-6 rounded-lg">
          <div className="flex items-start gap-3 mb-4">
            <div className="bg-[#eab308] p-2 rounded-lg text-white">
              <User className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลส่วนตัว</h3>
              <p className="text-sm text-gray-600">กรอกข้อมูลส่วนตัวของประชากร</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เลขบัตรประชาชน <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="citizenId"
                value={formData.citizenId}
                onChange={handleInputChange}
                maxLength={13}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="13 หลัก"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                คำนำหน้า <span className="text-red-500">*</span>
              </label>
              <select
                name="prefixId"
                value={formData.prefixId}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              >
                <option value="">-- เลือก --</option>
                {prefixes.map((prefix) => (
                  <option key={prefix.id} value={prefix.id}>
                    {prefix.name}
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
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="ชื่อจริง"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                นามสกุล <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="นามสกุล"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เพศ <span className="text-red-500">*</span>
              </label>
              <select
                name="sexId"
                value={formData.sexId}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              >
                <option value="">-- เลือก --</option>
                {sexes.map((sex) => (
                  <option key={sex.id} value={sex.id}>
                    {sex.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                วันเกิด
              </label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เบอร์โทรศัพท์
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                maxLength={10}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="10 หลัก"
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-white border border-gray-200 p-6 rounded-lg">
          <div className="flex items-start gap-3 mb-4">
            <div className="bg-[#eab308] p-2 rounded-lg text-white">
              <MapPin className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-[#1e3a8a]">ที่อยู่</h3>
              <p className="text-sm text-gray-600">กรอกที่อยู่ อำเภอ ตำบล และหมู่บ้าน</p>
            </div>
          </div>

          <input
            type="hidden"
            name="provinceId"
            value={formData.provinceId || ""}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                อำเภอ <span className="text-red-500">*</span>
              </label>
              <div
                onClick={() => setShowAmphoeModal(true)}
                className="relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] group bg-white border-gray-300"
              >
                {formData.amphoeId ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selectedAmphoe?.name}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-gray-400">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span>คลิกเพื่อเลือกอำเภอ...</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {formData.amphoeId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChange("amphoeId", "");
                        handleChange("tambonId", "");
                        handleChange("villageId", "");
                      }}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                      title="ล้างข้อมูล"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {!formData.amphoeId && (
                    <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                      ค้นหา
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ตำบล <span className="text-red-500">*</span>
              </label>
              <div
                onClick={() => {
                  if (formData.amphoeId) {
                    setShowTambonModal(true);
                  }
                }}
                className={`relative flex items-center justify-between w-full p-3 border rounded-lg transition-all hover:border-[#1e3a8a] group ${
                  formData.tambonId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'
                } ${!formData.amphoeId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {formData.tambonId ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selectedTambon?.name}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-gray-400">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span>{!formData.amphoeId ? "เลือกอำเภอก่อน" : "คลิกเพื่อเลือกตำบล..."}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {formData.tambonId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChange("tambonId", "");
                        handleChange("villageId", "");
                      }}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                      title="ล้างข้อมูล"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {!formData.tambonId && formData.amphoeId && (
                    <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                      ค้นหา
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                หมู่บ้าน <span className="text-red-500">*</span>
              </label>
              <div
                onClick={() => {
                  if (formData.tambonId) {
                    setShowVillageModal(true);
                  }
                }}
                className={`relative flex items-center justify-between w-full p-3 border rounded-lg transition-all hover:border-[#1e3a8a] group ${
                  formData.villageId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'
                } ${!formData.tambonId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {formData.villageId ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{selectedVillage?.name}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-gray-400">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span>{!formData.tambonId ? "เลือกตำบลก่อน" : "คลิกเพื่อเลือกหมู่บ้าน..."}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {formData.villageId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChange("villageId", "");
                      }}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-full transition-colors"
                      title="ล้างข้อมูล"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {!formData.villageId && formData.tambonId && (
                    <div className="px-3 py-1 bg-[#1e3a8a] text-white text-xs rounded-full group-hover:bg-[#172554] transition-colors">
                      ค้นหา
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                หมู่ที่
              </label>
              <input
                type="text"
                name="moo"
                value={formData.moo}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="ระบุหมู่ที่"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ตรอก
              </label>
              <input
                type="text"
                name="alley"
                value={formData.alley}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="ระบุตรอก"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ถนน
              </label>
              <input
                type="text"
                name="road"
                value={formData.road}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                placeholder="ระบุถนน"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate("/facility/staff/members")}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={updateMember.isPending}
            className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] disabled:bg-gray-400 flex items-center gap-2"
          >
            {updateMember.isPending ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                กำลังบันทึก...
              </>
            ) : (
              "บันทึก"
            )}
          </button>
        </div>
      </form>

      {/* Modals */}
      <AmphoeSelectorModal
        isOpen={showAmphoeModal}
        onClose={() => setShowAmphoeModal(false)}
        onSelect={handleAmphoeSelect}
        selectedId={formData.amphoeId}
        amphoes={amphoes}
      />
      <TambonSelectorModal
        isOpen={showTambonModal}
        onClose={() => setShowTambonModal(false)}
        onSelect={handleTambonSelect}
        selectedId={formData.tambonId}
        tambons={tambons}
      />
      <VillageSelectorModal
        isOpen={showVillageModal}
        onClose={() => setShowVillageModal(false)}
        onSelect={handleVillageSelect}
        selectedId={formData.villageId}
        villages={villages}
      />
    </div>
  );
}
