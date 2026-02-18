import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, X, PlusCircle, FileSpreadsheet, Upload, AlertCircle, CheckCircle, Download } from "lucide-react";
import { useFacilities } from "../../facility/hooks/use-facility.js";
import { useCreateFacilityAdmin, useImportFacilityAdmins } from "../hooks/use-facility-admin.js";
import { usePrefixes } from "../../../hooks/use-prefixes.js";
import FacilitySelectorModal from "../../../components/FacilitySelectorModal.jsx";
import Swal from "sweetalert2";

function CreateFacilityAdmin() {
    const navigate = useNavigate();
    const [mode, setMode] = useState("single"); // 'single' | 'import'
    const [importFile, setImportFile] = useState(null);
    const [importResult, setImportResult] = useState(null);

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

    // Import Mutation
    const importMutation = useImportFacilityAdmins({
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

    // Use mutation hook with cache invalidation
    const createMutation = useCreateFacilityAdmin({
        onSuccess: () => {
            Swal.fire({
                icon: "success",
                title: "เพิ่มผู้ดูแลระบบสำเร็จ",
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
            });
            navigate("/central/admin/facility-admins");
        },
        onError: (err) => {
            Swal.fire({
                icon: "error",
                title:
                    err.response?.data?.message ||
                    err.message ||
                    "ไม่สามารถเพิ่มผู้ดูแลระบบได้",
                confirmButtonColor: "#1e3a8a",
            });
        },
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        // For username: format to lowercase and remove invalid characters
        let processedValue = type === "checkbox" ? checked : value;
        if (name === "username" && value) {
            // Convert to lowercase and only allow letters, numbers, @, underscores, hyphens
            processedValue = value.toLowerCase().replace(/[^a-z0-9_@-]/g, "");
        }

        // For phone: only allow digits, max 10 digits
        if (name === "phone" && value) {
            processedValue = value.replace(/[^0-9]/g, "").slice(0, 10);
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

        // Validate password match
        const newErrors = {};
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
            setErrors(newErrors);
            return;
        }

        // Validate password required for Create
        if (!formData.password) {
            newErrors.password = "กรุณากรอกรหัสผ่าน";
            setErrors(newErrors);
            return;
        }

        const { confirmPassword, ...submitData } = formData;
        createMutation.mutate(submitData);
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
                        <UserPlus className="text-[#eab308]" size={28} />
                        เพิ่มผู้ดูแลระบบหน่วยบริการใหม่
                    </h1>
                    <p className="text-gray-500 mt-1 text-sm">
                        เพิ่มบัญชีผู้ดูแลระบบหน่วยบริการใหม่
                    </p>
                </div>
            </div>

            {/* Mode selection tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
                <button
                    onClick={() => setMode("single")}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${mode === "single"
                        ? "bg-white text-[#1e3a8a] shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    เพิ่มรายคน
                </button>
                <button
                    onClick={() => setMode("import")}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${mode === "import"
                        ? "bg-white text-[#1e3a8a] shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    <FileSpreadsheet size={16} />
                    นำเข้าจาก Excel
                </button>
            </div>

            {mode === "single" ? (
                /* Form */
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
                                            ใช้สำหรับเข้าสู่ระบบ • รองรับภาษาอังกฤษ (a-z), ตัวเลข (0-9),
                                            @, ขีด (-) และขีดล่าง (_) เท่านั้น
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            รหัสผ่าน <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            required
                                            className={`w-full px-3 py-2 bg-gray-50 border rounded-md text-sm focus:outline-none focus:ring-2 transition-all ${errors.password
                                                ? "border-red-500 focus:ring-red-600 focus:border-transparent"
                                                : "border-gray-300 focus:ring-[#1e3a8a] focus:border-transparent"
                                                }`}
                                            placeholder="กรอกรหัสผ่าน"
                                        />
                                        {errors.password && (
                                            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            ยืนยันรหัสผ่าน <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleInputChange}
                                            required
                                            className={`w-full px-3 py-2 bg-gray-50 border rounded-md text-sm focus:outline-none focus:ring-2 transition-all ${errors.confirmPassword
                                                ? "border-red-500 focus:ring-red-600 focus:border-transparent"
                                                : "border-gray-300 focus:ring-[#1e3a8a] focus:border-transparent"
                                                }`}
                                            placeholder="กรอกรหัสผ่านอีกครั้ง"
                                        />
                                        {errors.confirmPassword && (
                                            <p className="text-red-500 text-sm mt-1">
                                                {errors.confirmPassword}
                                            </p>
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
                          ${formData.facilityId
                                                    ? "bg-blue-50 border-[#1e3a8a]"
                                                    : "bg-white border-gray-300"
                                                }
                        `}
                                        >
                                            {formData.facilityId ? (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white">
                                                        <UserPlus className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {facilities.find(
                                                                (f) => f.id === Number(formData.facilityId)
                                                            )?.name || ""}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {facilities.find(
                                                                (f) => f.id === Number(formData.facilityId)
                                                            )?.amphoe?.name || ""}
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
                                                            handleInputChange({
                                                                target: { name: "facilityId", value: "" },
                                                            });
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
                                disabled={createMutation.isPending}
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="submit"
                                disabled={createMutation.isPending}
                                className="px-6 py-2 bg-[#1e3a8a] text-white rounded-md font-medium hover:bg-[#172554] transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {createMutation.isPending ? "กำลังบันทึก..." : "เพิ่มผู้ดูแลระบบ"}
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                /* Import UI */
                <div className="space-y-6">
                    {/* Instructions */}
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-4">
                        <AlertCircle className="text-[#1e3a8a] w-6 h-6 flex-shrink-0" />
                        <div className="text-sm text-[#1e3a8a]">
                            <h3 className="font-semibold mb-1">คำแนะนำการใช้งาน</h3>
                            <p>กรุณาเตรียมไฟล์ Excel (.xlsx) ที่มีโครงสร้างดังนี้:</p>
                            <ul className="list-disc ml-5 mt-1 space-y-1">
                                <li><strong>ชื่อผู้ใช้ (username)</strong>: ภาษาอังกฤษ ตัวเลข หรือ @ _ -</li>
                                <li><strong>รหัสผ่าน</strong>: รหัสผ่านสำหรับเข้าสู่ระบบ</li>
                                <li><strong>คำนำหน้า</strong>: เช่น นาย, นาง, นางสาว (ต้องตรงกับในระบบ)</li>
                                <li><strong>ชื่อ, นามสกุล</strong>: ชื่อและนามสกุลจริง</li>
                                <li><strong>เบอร์โทร, อีเมล</strong>: ข้อมูลติดต่อ (ถ้ามี)</li>
                                <li><strong>หน่วยงาน</strong>: ชื่อหน่วยงานที่ต้องตรงกับในระบบเป๊ะๆ</li>
                                <li><strong>สถานะการใช้งาน</strong>: 'เปิด' หรือ 'ปิด'</li>
                            </ul>
                            <div className="mt-3">
                                <a
                                    href="https://docs.google.com/spreadsheets/d/15BGxCbOfpzIgGOIdoP2_amLXj59KDzdXcl-l7kftxr4/edit?usp=sharing"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                                >
                                    <FileSpreadsheet size={14} /> ดูไฟล์ตัวอย่าง
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Upload Area */}
                    <div className="bg-white rounded-lg shadow-md border-t-4 border-[#eab308] p-8">
                        <div className="max-w-xl mx-auto text-center">
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    accept=".xlsx, .xls"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center justify-center pointer-events-none">
                                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-[#1e3a8a]">
                                        <Upload size={32} />
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                                        {importFile ? importFile.name : "คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่"}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        รองรับไฟล์นามสกุล .xlsx เท่านั้น (ขนาดไม่เกิน 10MB)
                                    </p>
                                </div>
                            </div>

                            {importFile && (
                                <div className="mt-6">
                                    <button
                                        onClick={handleImportSubmit}
                                        disabled={importMutation.isPending}
                                        className="w-full sm:w-auto px-8 py-2.5 bg-[#eab308] text-[#1e3a8a] font-bold rounded-full hover:bg-[#ca9a07] transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
                                    >
                                        {importMutation.isPending ? "กำลังอัปโหลด..." : "เริ่มนำเข้าข้อมูล"}
                                        {!importMutation.isPending && <ArrowLeft className="rotate-180" size={18} />}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Result Summary */}
                    {importResult && (
                        <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden animate-fade-in">
                            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                    <CheckCircle className="text-green-500" size={20} />
                                    ผลการนำเข้าข้อมูล
                                </h3>
                                <div className="flex gap-3 text-sm">
                                    <span className="text-green-600 font-medium">สำเร็จ: {importResult.summary.success}</span>
                                    <span className="text-red-600 font-medium">ล้มเหลว: {importResult.summary.failed}</span>
                                    <span className="text-gray-600">ทั้งหมด: {importResult.summary.total}</span>
                                </div>
                            </div>

                            {importResult.errors.length > 0 ? (
                                <div className="max-h-60 overflow-y-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                                            <tr>
                                                <th className="px-6 py-3">แถวที่</th>
                                                <th className="px-6 py-3">สาเหตุ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {importResult.errors.map((err, idx) => (
                                                <tr key={idx} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-6 py-4 font-medium text-gray-900 w-24">
                                                        {err.row}
                                                    </td>
                                                    <td className="px-6 py-4 text-red-600">
                                                        {err.message}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-8 text-center text-gray-500">
                                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                    <p>นำเข้าข้อมูลสำเร็จทุกรายการ ไม่มีข้อผิดพลาด</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            <FacilitySelectorModal
                isOpen={isFacilityModalOpen}
                onClose={() => setIsFacilityModalOpen(false)}
                onSelect={(facility) => {
                    handleInputChange({
                        target: { name: "facilityId", value: facility.id.toString() },
                    });
                }}
                selectedId={formData.facilityId ? Number(formData.facilityId) : null}
                facilities={facilities}
            />
        </div>
    );
}

export default CreateFacilityAdmin;
