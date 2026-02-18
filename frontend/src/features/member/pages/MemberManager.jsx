import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, User, Plus, X, Loader2, ClipboardCheck } from "lucide-react";
import { useSearchMember, useVerifyMember } from "../hooks/use-member";
import { usePatientTypes } from "@/hooks/use-patient-types";
import { useDisabilityTypes } from "@/hooks/use-disability-types";
import Swal from "sweetalert2";

function MemberManager() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL params as source of truth
  const urlSearch = searchParams.get("search") || "";

  // Local state for inputs
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [hasSearched, setHasSearched] = useState(false);

  // Sync local state with URL params
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  // Verify form state
  const [patientTypeId, setPatientTypeId] = useState("1"); // Default to ปกติ (id=1)
  const [disabilityTypeId, setDisabilityTypeId] = useState("");
  const [congenitalDisease, setCongenitalDisease] = useState("");

  // Hooks
  const { data: memberResponse, isLoading: searchLoading, error: searchError, refetch } = useSearchMember(
    searchTerm,
    { enabled: false }
  );
  const member = memberResponse?.data;

  const { data: patientTypes = [] } = usePatientTypes();
  const { data: disabilityTypes = [] } = useDisabilityTypes();

  // Load latest survey data when member is found
  useEffect(() => {
    if (member && member.surveys && member.surveys.length > 0) {
      const latestSurvey = member.surveys[0];
      setPatientTypeId(latestSurvey.patientTypeId?.toString() || "1");
      setDisabilityTypeId(latestSurvey.disabilityTypeId?.toString() || "");
      setCongenitalDisease(latestSurvey.congenitalDisease || "");
    } else if (member) {
      // If member has no survey, reset to defaults
      setPatientTypeId("1");
      setDisabilityTypeId("");
      setCongenitalDisease("");
    }
  }, [member]);

  const verifyMember = useVerifyMember({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "บันทึกการตรวจสำเร็จ",
        timer: 1500,
        showConfirmButton: false,
      });
      // Reset form to default
      setPatientTypeId("1");
      setDisabilityTypeId("");
      setCongenitalDisease("");
      // Clear search and return to initial state
      setSearchTerm("");
      setHasSearched(false);
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "บันทึกการตรวจไม่สำเร็จ",
        text: error.response?.data?.message || "เกิดข้อผิดพลาด",
      });
    },
  });

  // Check if PatientType is "ผู้พิการ" (id=2) to enable DisabilityType
  const selectedPatientType = patientTypes.find((pt) => pt.id === parseInt(patientTypeId));
  const isDisabilityTypeEnabled = selectedPatientType?.id === 2 || selectedPatientType?.name === "ผู้พิการ";

  // Calculate age from birthDate
  const calculateAge = (birthDate) => {
    if (!birthDate) return "-";
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleSearch = () => {
    if (!searchTerm || !/^\d{13}$/.test(searchTerm)) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกเลขบัตรประชาชน",
        text: "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก",
      });
      return;
    }
    // Sync to URL
    const newParams = new URLSearchParams(searchParams);
    newParams.set("search", searchTerm);
    setSearchParams(newParams);
    setHasSearched(true);
    refetch();
  };

  const handleVerify = () => {
    if (!patientTypeId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกประเภทผู้ป่วย",
      });
      return;
    }
    if (isDisabilityTypeEnabled && !disabilityTypeId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกประเภทความพิการ",
      });
      return;
    }

    verifyMember.mutate({
      id: member.id,
      data: {
        patientTypeId: parseInt(patientTypeId),
        disabilityTypeId: disabilityTypeId ? parseInt(disabilityTypeId) : null,
        congenitalDisease: congenitalDisease || null,
      },
    });
  };

  // Handle clear - sync URL
  const handleClear = () => {
    setSearchTerm("");
    setHasSearched(false);
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-gray-200">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <User className="text-[#eab308]" size={28} />
            จัดการข้อมูลประชากร
          </h1>
          <p className="text-gray-500 mt-1 text-sm pl-9">
            ค้นหา และตรวจสอบข้อมูลประชากร
          </p>

          {/* Search Bar */}
          <div className="mt-4 pl-9">
            <div className="flex gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={13}
                  placeholder="ค้นหาเลขบัตรประชาชน 13 หลัก..."
                  value={searchTerm}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setSearchTerm(value);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent text-sm"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={searchLoading || searchTerm.length !== 13}
                className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] transition-colors flex items-center gap-2 text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {searchLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    กำลังค้นหา...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    ค้นหา
                  </>
                )}
              </button>
              {searchTerm && (
                <button
                  onClick={handleClear}
                  className="px-5 py-2.5 border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 text-sm"
                >
                  <X size={18} />
                  ล้าง
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Add Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (searchTerm.length !== 13) {
                Swal.fire({
                  icon: "warning",
                  title: "กรุณากรอกเลขบัตรประชาชนก่อน",
                  text: "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก",
                  confirmButtonColor: "#1e3a8a",
                });
                return;
              }
              navigate("/facility/staff/member/create");
            }}
            className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            เพิ่มประชากรใหม่
          </button>
        </div>
      </div>

      {/* Hidden Block - Show when searched */}
      {hasSearched && (
        <div className="space-y-6">
          {searchLoading && (
            <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] p-12 text-center">
              <div className="flex flex-col items-center">
                <Loader2 className="animate-spin text-[#1e3a8a]" size={40} />
                <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังค้นหา...</p>
              </div>
            </div>
          )}

          {!searchLoading && member && (
            <>
              {/* Member Info Section */}
              <div className="bg-white border border-gray-200 p-6 rounded-lg">
                <div className="flex items-start gap-3 mb-4">
                  <div className="bg-[#eab308] p-2 rounded-lg text-white">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลประชากร</h3>
                    <p className="text-sm text-gray-600">รายละเอียดประชากรที่ค้นพบ</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">ชื่อ-นามสกุล</p>
                    <p className="font-semibold text-gray-900">
                      {member.prefix?.name}{member.firstName} {member.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">เลขบัตรประชาชน</p>
                    <p className="font-semibold text-gray-900">{member.citizenId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">อายุ</p>
                    <p className="font-semibold text-gray-900">{calculateAge(member.birthDate)} ปี</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">เพศ</p>
                    <p className="font-semibold text-gray-900">{member.sex?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">เบอร์โทรศัพท์</p>
                    <p className="font-semibold text-gray-900">{member.phone || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">วันเกิด</p>
                    <p className="font-semibold text-gray-900">
                      {member.birthDate
                        ? new Date(member.birthDate).toLocaleDateString("th-TH")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">หมู่ที่</p>
                    <p className="font-semibold text-gray-900">{member.moo || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">หมู่บ้าน</p>
                    <p className="font-semibold text-gray-900">{member.village?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">ตำบล</p>
                    <p className="font-semibold text-gray-900">{member.tambon?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">อำเภอ</p>
                    <p className="font-semibold text-gray-900">{member.amphoe?.name || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Verification Section */}
              <div className="bg-white border border-gray-200 p-6 rounded-lg">
                <div className="flex items-start gap-3 mb-4">
                  <div className="bg-[#eab308] p-2 rounded-lg text-white">
                    <ClipboardCheck className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลการตรวจ</h3>
                    <p className="text-sm text-gray-600">บันทึกข้อมูลการตรวจ</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Patient Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ประเภทผู้ป่วย <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={patientTypeId}
                      onChange={(e) => {
                        setPatientTypeId(e.target.value);
                        setDisabilityTypeId(""); // Reset disability type when patient type changes
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                    >
                      {patientTypes.map((pt) => (
                        <option key={pt.id} value={pt.id}>
                          {pt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Disability Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ประเภทความพิการ
                      {isDisabilityTypeEnabled && <span className="text-red-500">*</span>}
                    </label>
                    <select
                      value={disabilityTypeId}
                      onChange={(e) => setDisabilityTypeId(e.target.value)}
                      disabled={!isDisabilityTypeEnabled}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value="">-- เลือกประเภทความพิการ --</option>
                      {disabilityTypes.map((dt) => (
                        <option key={dt.id} value={dt.id}>
                          {dt.name}
                        </option>
                      ))}
                    </select>
                    {!isDisabilityTypeEnabled && patientTypeId && (
                      <p className="text-xs text-gray-500 mt-1">
                        เลือก "ผู้พิการ" ถึงจะสามารถเลือกได้
                      </p>
                    )}
                  </div>

                  {/* Congenital Disease */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      โรคประจำตัว/อาการป่วย
                    </label>
                    <textarea
                      value={congenitalDisease}
                      onChange={(e) => setCongenitalDisease(e.target.value)}
                      rows={3}
                      placeholder="กรอกโรคประจำตัวหรืออาการป่วย..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6 pt-4 border-t">
                  <button
                    onClick={handleVerify}
                    disabled={verifyMember.isPending}
                    className="flex-1 px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {verifyMember.isPending ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        กำลังบันทึก...
                      </>
                    ) : (
                      "บันทึกการตรวจ"
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setPatientTypeId("1");
                      setDisabilityTypeId("");
                      setCongenitalDisease("");
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    ล้างค่า
                  </button>
                </div>
              </div>
            </>
          )}

          {!searchLoading && !member && (
            <>
              {/* Member not found */}
              <div className="flex flex-col items-center justify-center py-12 text-gray-500 bg-gray-50/50 rounded-lg">
                <User size={48} className="text-gray-300 mb-2" />
                <p className="text-lg font-medium text-gray-600">
                  ไม่พบประชากร เลขบัตรประชาชน: {searchTerm}
                </p>
                <p className="text-sm">คุณต้องการเพิ่มประชากรใหม่หรือไม่?</p>
                <button
                  onClick={() => navigate("/facility/staff/member/create", {
                    state: { citizenId: searchTerm }
                  })}
                  className="mt-4 px-5 py-2.5 bg-[#1e3a8a] text-white rounded-md font-semibold hover:bg-[#172554] transition-all shadow-sm flex items-center gap-2 text-sm"
                >
                  <Plus size={18} />
                  เพิ่มประชากรใหม่
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default MemberManager;
