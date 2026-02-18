import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, User, Loader2, Plus, MapPin, X, ClipboardCheck, FileSpreadsheet, Upload, AlertCircle, CheckCircle, Download } from "lucide-react";
import { useCreateMember, useImportMembers } from "../hooks/use-member";
import { usePrefixes } from "@/hooks/use-prefixes";
import { useSexes } from "@/hooks/use-sexes";
import { useAmphoes } from "@/hooks/use-amphoes";
import { useTambons } from "@/hooks/use-tambon";
import { useVillages } from "@/hooks/use-village";
import { usePatientTypes } from "@/hooks/use-patient-types";
import { useDisabilityTypes } from "@/hooks/use-disability-types";
import AmphoeSelectorModal from "@/components/AmphoeSelectorModal";
import TambonSelectorModal from "@/components/TambonSelectorModal";
import VillageSelectorModal from "@/components/VillageSelectorModal";
import Swal from "sweetalert2";

export default function CreateMember() {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedCitizenId = location.state?.citizenId || "";

  const [formData, setFormData] = useState({
    citizenId: preselectedCitizenId,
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
    // Survey fields
    patientTypeId: "1", // Default to ปกติ (id=1)
    disabilityTypeId: "",
    congenitalDisease: "",
  });

  const [showAmphoeModal, setShowAmphoeModal] = useState(false);
  const [showTambonModal, setShowTambonModal] = useState(false);
  const [showVillageModal, setShowVillageModal] = useState(false);

  // Import Mode State
  const [mode, setMode] = useState("single"); // 'single' | 'import'
  const [importFile, setImportFile] = useState(null);
  const [importResult, setImportResult] = useState(null);

  const importMutation = useImportMembers({
    onSuccess: (data) => {
      setImportResult(data);
      Swal.fire({
        icon: "success",
        title: "นำเข้าข้อมูลเสร็จสิ้น",
        text: `สำเร็จ ${data.summary.success} รายการ, ล้มเหลว ${data.summary.failed} รายการ`,
        timer: 3000,
        timerProgressBar: true
      });
    },
    onError: (err) => {
      Swal.fire({
        icon: "error",
        title: "การนำเข้าล้มเหลว",
        text: err.response?.data?.message || err.message || "เกิดข้อผิดพลาดในการอัปโหลดไฟล์",
        confirmButtonColor: "#1e3a8a",
      });
    }
  });

  // Hooks
  const { data: prefixes = [] } = usePrefixes();
  const { data: sexes = [] } = useSexes();
  const { data: amphoes = [] } = useAmphoes();
  const { data: tambons = [] } = useTambons(formData.amphoeId);
  const { data: villages = [] } = useVillages({ tambonId: formData.tambonId });
  const { data: patientTypes = [] } = usePatientTypes();
  const { data: disabilityTypes = [] } = useDisabilityTypes();

  // Enable disability type only when patientType = 2 (ผู้พิการ)
  const selectedPatientType = patientTypes.find((pt) => pt.id === parseInt(formData.patientTypeId));
  const isDisabilityTypeEnabled = selectedPatientType?.id === 2;

  // Get selected names for display
  const selectedAmphoe = amphoes.find(a => a.id === formData.amphoeId);
  const selectedTambon = tambons.find(t => t.id === formData.tambonId);
  const selectedVillage = villages.find(v => v.id === formData.villageId);

  const createMember = useCreateMember({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "เพิ่มประชากรพร้อมข้อมูลการตรวจสำเร็จ",
        text: "เพิ่มข้อมูลประชากรและบันทึกการตรวจเบื้องต้นเรียบร้อยแล้ว",
        confirmButtonColor: "#1e3a8a",
      }).then(() => {
        navigate("/facility/staff/member-manager");
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "เพิ่มประชากรไม่สำเร็จ",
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

  const validate = () => {
    if (!formData.citizenId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกเลขบัตรประชาชน",
        text: "เลขบัตรประชาชนเป็นข้อมูลที่จำเป็นต้องกรอก",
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

    if (!formData.patientTypeId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกประเภทผู้ป่วย",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    if (isDisabilityTypeEnabled && !formData.disabilityTypeId) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาเลือกประเภทความพิการ",
        confirmButtonColor: "#1e3a8a",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    // Convert empty strings to null for optional fields
    const dataToSubmit = {
      ...formData,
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
      // Survey fields
      patientTypeId: formData.patientTypeId || 1,
      disabilityTypeId: formData.disabilityTypeId || null,
      congenitalDisease: formData.congenitalDisease || null,
    };

    createMember.mutate(dataToSubmit);
  };

  const handleAmphoeSelect = (amphoe) => {
    setFormData((prev) => ({
      ...prev,
      provinceId: amphoe.provinceId,
      amphoeId: amphoe.id,
      tambonId: "",
      villageId: "",
    }));
    setShowAmphoeModal(false);
  };

  const handleTambonSelect = (tambon) => {
    setFormData((prev) => ({
      ...prev,
      tambonId: tambon.id,
      villageId: "",
    }));
    setShowTambonModal(false);
  };

  const handleVillageSelect = (village) => {
    setFormData((prev) => ({
      ...prev,
      villageId: village.id,
    }));
    setShowVillageModal(false);
  };

  const clearAmphoe = () => {
    setFormData((prev) => ({
      ...prev,
      provinceId: "",
      amphoeId: "",
      tambonId: "",
      villageId: "",
    }));
  };

  const clearTambon = () => {
    setFormData((prev) => ({
      ...prev,
      tambonId: "",
      villageId: "",
    }));
  };

  const clearVillage = () => {
    setFormData((prev) => ({
      ...prev,
      villageId: "",
    }));
  };

  const formatThaiDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString("th-TH", { month: "long" });
    const year = date.getFullYear() + 543;
    return `${day} ${month} ${year}`;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel"
      ];
      if (!validTypes.includes(file.type) && !file.name.endsWith('.xlsx')) {
        Swal.fire({
          icon: "error",
          title: "ไฟล์ไม่ถูกต้อง",
          text: "กรุณาอัปโหลดไฟล์ Excel (.xlsx) เท่านั้น",
        });
        e.target.value = null;
        return;
      }
      setImportFile(file);
      setImportResult(null); // Clear previous result
    }
  };

  const handleImportSubmit = () => {
    if (!importFile) return;

    const formData = new FormData();
    formData.append("file", importFile);

    importMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <main className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 mb-6 border-b border-gray-200">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/facility/staff/member-manager")}
                className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
                <User className="text-[#eab308]" size={28} />
                เพิ่มประชากรใหม่
              </h1>
            </div>
            <p className="text-gray-500 mt-1 text-sm pl-14">
              กรอกข้อมูลประชากรใหม่ลงในระบบ
            </p>
          </div>
        </div>

        {/* Mode Selection */}
        <div className="flex space-x-1 bg-gray-200 p-1 rounded-lg w-fit mb-6">
          <button
            onClick={() => setMode("single")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${mode === "single"
              ? "bg-white text-[#1e3a8a] shadow-sm"
              : "text-gray-600 hover:text-gray-800"
              }`}
          >
            เพิ่มรายคน
          </button>
          <button
            onClick={() => setMode("import")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${mode === "import"
              ? "bg-white text-[#1e3a8a] shadow-sm"
              : "text-gray-600 hover:text-gray-800"
              }`}
          >
            <FileSpreadsheet size={16} />
            นำเข้าจาก Excel
          </button>
        </div>

        {mode === "import" ? (
          <div className="bg-white rounded-lg shadow-md border-t-4 border-[#eab308] p-6 animate-in fade-in duration-300">
            <h2 className="text-xl font-bold text-[#1e3a8a] mb-6 flex items-center gap-2">
              <Upload className="w-6 h-6" />
              นำเข้าข้อมูลประชากรจาก Excel
            </h2>

            {/* Instruction Card */}
            <div className="mb-6 bg-blue-50 border border-blue-100 rounded-lg p-6">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[#1e3a8a] mb-3 flex items-center gap-2">
                    <AlertCircle size={20} />
                    คำแนะนำการใช้งาน
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    กรุณาเตรียมไฟล์ Excel (.xlsx) ที่มีโครงสร้างดังนี้:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1.5 list-disc pl-5 mb-4">
                    <li><span className="font-semibold">เลขบัตรประชาชน:</span> 13 หลัก (ห้ามซ้ำกับที่มีในระบบ)</li>
                    <li><span className="font-semibold">ชื่อ, นามสกุล:</span> ภาษาไทย</li>
                    <li><span className="font-semibold">วัน/เดือน/ปีเกิด:</span> รูปแบบ dd/mm/yyyy (ปี พ.ศ.)</li>
                    <li><span className="font-semibold">ที่อยู่:</span> บ้านเลขที่, หมู่ที่, ตำบล, อำเภอ, จังหวัด</li>
                    <li><span className="font-semibold">ประเภทผู้ป่วย:</span> หากเว้นว่างระบบจะกำหนดให้เป็น "ปกติ"</li>
                    <li><span className="font-semibold">ประเภทความพิการ:</span> ระบุเฉพาะกรณีเป็นผู้พิการ</li>
                  </ul>
                </div>
                <a
                  href="https://docs.google.com/spreadsheets/d/1p1u6hITtyOO87RGn3CqOQOzQh8SxNVd9bGsirxMaIrY/edit?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-white text-[#1e3a8a] border border-[#1e3a8a] rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors shadow-sm whitespace-nowrap"
                >
                  <FileSpreadsheet size={16} />
                  ดูไฟล์ตัวอย่าง
                </a>
              </div>
            </div>

            {/* Upload Section */}
            <div className="mb-8">
              <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 border-gray-300 hover:border-[#1e3a8a] transition-all">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-12 h-12 mb-4 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold text-[#1e3a8a]">คลิกเพื่ออัปโหลด</span> หรือลากไฟล์มาวาง
                  </p>
                  <p className="text-xs text-gray-500">
                    รองรับไฟล์ .xlsx, .xls (สูงสุด 10MB)
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".xlsx, .xls"
                  onChange={handleFileChange}
                />
              </label>

              {importFile && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg flex items-center justify-between border border-blue-100">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="w-8 h-8 text-[#1e3a8a]" />
                    <div>
                      <p className="font-semibold text-gray-900">{importFile.name}</p>
                      <p className="text-sm text-gray-500">
                        {(importFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setImportFile(null);
                      setImportResult(null);
                    }}
                    className="p-2 hover:bg-blue-100 rounded-full text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleImportSubmit}
                  disabled={!importFile || importMutation.isPending}
                  className="px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-sm"
                >
                  {importMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      กำลังนำเข้าข้อมูล...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      เริ่มการนำเข้า
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Import Result */}
            {importResult && (
              <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-500 text-sm">รายการทั้งหมด</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {importResult.summary.total}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <p className="text-green-700 text-sm font-medium">นำเข้าสำเร็จ</p>
                    </div>
                    <p className="text-2xl font-bold text-green-700">
                      {importResult.summary.success}
                    </p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <p className="text-red-700 text-sm font-medium">นำเข้าไม่สำเร็จ</p>
                    </div>
                    <p className="text-2xl font-bold text-red-700">
                      {importResult.summary.failed}
                    </p>
                  </div>
                </div>

                {importResult.errors?.length > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-red-50 px-4 py-3 border-b flex items-center justify-between">
                      <h3 className="font-semibold text-red-800 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        รายการที่พบปัญหา
                      </h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-700 font-medium sticky top-0 shadow-sm">
                          <tr>
                            <th className="px-4 py-3 w-20">แถวที่</th>
                            <th className="px-4 py-3">รายละเอียดปัญหา</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {importResult.errors.map((err, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-gray-600 font-mono">
                                {err.row}
                              </td>
                              <td className="px-4 py-3 text-red-600">
                                {err.message}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Single Form */
          <div className="bg-white rounded-lg shadow p-6 md:p-8">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {/* Personal Information */}
                <div className="bg-white border border-gray-200 p-6 rounded-lg">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="bg-[#eab308] p-2 rounded-lg text-white">
                      <User className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลส่วนตัว</h3>
                      <p className="text-sm text-gray-600">กรอกข้อมูลส่วนตัว</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Citizen ID - Required */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        เลขบัตรประชาชน <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        name="citizenId"
                        value={formData.citizenId}
                        onChange={handleInputChange}
                        placeholder="13 หลัก"
                        maxLength={13}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>

                    {/* Prefix */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        คำนำหน้า <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="prefixId"
                        value={formData.prefixId}
                        onChange={handleInputChange}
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

                    {/* Sex */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        เพศ <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="sexId"
                        value={formData.sexId}
                        onChange={handleInputChange}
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

                    {/* First Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ชื่อ <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        นามสกุล <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>

                    {/* Birth Date */}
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
                      {formData.birthDate && (
                        <p className="text-xs text-gray-500 mt-1">
                          วันเกิด: {formatThaiDate(formData.birthDate)}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="md:col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        เบอร์โทรศัพท์
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="10 หลัก"
                        maxLength={10}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>
                  </div>
                </div>

                {/* Address Information */}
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Province - Fixed to Sakon Nakhon */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        จังหวัด
                      </label>
                      <div className="relative flex items-center justify-between w-full p-3 border rounded-lg bg-blue-50 border-[#1e3a8a]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">สกลนคร</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Amphoe Selector */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        อำเภอ
                      </label>
                      <div
                        onClick={() => setShowAmphoeModal(true)}
                        className={`
                        relative flex items-center justify-between w-full p-3 border rounded-lg cursor-pointer transition-all hover:border-[#1e3a8a] group
                        ${formData.amphoeId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
                      `}
                      >
                        {formData.amphoeId ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                              <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {selectedAmphoe?.name}
                              </p>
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
                              onClick={(e) => {
                                e.stopPropagation();
                                clearAmphoe();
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

                    {/* Tambon Selector */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ตำบล
                      </label>
                      <div
                        onClick={() => {
                          if (formData.amphoeId) {
                            setShowTambonModal(true);
                          }
                        }}
                        className={`
                        relative flex items-center justify-between w-full p-3 border rounded-lg transition-all hover:border-[#1e3a8a] group
                        ${formData.tambonId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
                        ${!formData.amphoeId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      >
                        {formData.tambonId ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                              <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {selectedTambon?.name}
                              </p>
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
                              onClick={(e) => {
                                e.stopPropagation();
                                clearTambon();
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

                    {/* Village Selector */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        หมู่บ้าน
                      </label>
                      <div
                        onClick={() => {
                          if (formData.tambonId) {
                            setShowVillageModal(true);
                          }
                        }}
                        className={`
                        relative flex items-center justify-between w-full p-3 border rounded-lg transition-all hover:border-[#1e3a8a] group
                        ${formData.villageId ? 'bg-blue-50 border-[#1e3a8a]' : 'bg-white border-gray-300'}
                        ${!formData.tambonId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      >
                        {formData.villageId ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                              <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {selectedVillage?.name}
                              </p>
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
                              onClick={(e) => {
                                e.stopPropagation();
                                clearVillage();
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

                    {/* Road */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ถนน
                      </label>
                      <input
                        type="text"
                        name="road"
                        value={formData.road}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>

                    {/* House No / Moo */}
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
                      />
                    </div>

                    {/* Alley */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ซอย
                      </label>
                      <input
                        type="text"
                        name="alley"
                        value={formData.alley}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>
                  </div>
                </div>

                {/* Survey Information */}
                <div className="bg-white border border-gray-200 p-6 rounded-lg">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="bg-[#eab308] p-2 rounded-lg text-white">
                      <ClipboardCheck className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลการตรวจเบื้องต้น</h3>
                      <p className="text-sm text-gray-600">บันทึกข้อมูลการตรวจเบื้องต้น</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Patient Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ประเภทผู้ป่วย
                      </label>
                      <select
                        name="patientTypeId"
                        value={formData.patientTypeId}
                        onChange={(e) => {
                          handleInputChange(e);
                          if (parseInt(e.target.value) !== 2) {
                            setFormData((prev) => ({ ...prev, disabilityTypeId: "" }));
                          }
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
                        name="disabilityTypeId"
                        value={formData.disabilityTypeId}
                        onChange={handleInputChange}
                        disabled={!isDisabilityTypeEnabled}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <option value="">-- เลือก --</option>
                        {disabilityTypes.map((dt) => (
                          <option key={dt.id} value={dt.id}>
                            {dt.name}
                          </option>
                        ))}
                      </select>
                      {!isDisabilityTypeEnabled && formData.patientTypeId && (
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
                        name="congenitalDisease"
                        value={formData.congenitalDisease}
                        onChange={handleInputChange}
                        rows={3}
                        placeholder="กรอกโรคประจำตัวหรืออาการป่วย..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t">
                <button
                  type="button"
                  onClick={() => navigate("/facility/staff/member-manager")}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={createMember.isPending}
                  className="px-6 py-3 bg-[#1e3a8a] text-white rounded-lg font-medium hover:bg-[#172554] disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {createMember.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      กำลังบันทึก...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      บันทึกข้อมูล
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Selector Modals */}
      <AmphoeSelectorModal
        isOpen={showAmphoeModal}
        onClose={() => setShowAmphoeModal(false)}
        onSelect={handleAmphoeSelect}
        selectedId={formData.amphoeId}
        provinceId={formData.provinceId}
        amphoes={amphoes}
      />

      <TambonSelectorModal
        isOpen={showTambonModal}
        onClose={() => setShowTambonModal(false)}
        onSelect={handleTambonSelect}
        selectedId={formData.tambonId}
        amphoeId={formData.amphoeId}
        tambons={tambons}
      />

      <VillageSelectorModal
        isOpen={showVillageModal}
        onClose={() => setShowVillageModal(false)}
        onSelect={handleVillageSelect}
        selectedId={formData.villageId}
        tambonId={formData.tambonId}
        villages={villages || []}
      />
    </div>
  );
}
