import { useCallback, useState } from "react";
import { Home, MapPin, Info, Map } from "lucide-react";
import { useCreateHousehold } from "../hooks/use-households";
import { useCreateSurvey } from "../hooks/use-surveys";
import { useLookupData } from "../hooks/use-survey-lookup-data";
import Swal from "sweetalert2";
import { useAmphoes } from "../../../hooks/use-amphoes";
import { useTambons } from "../../../hooks/use-tambon";
import { useVillages } from "../../../hooks/use-village";
import AmphoeSelectorModal from "../../../components/AmphoeSelectorModal";
import TambonSelectorModal from "../../../components/TambonSelectorModal";
import VillageSelectorModal from "../../../components/VillageSelectorModal";

// Default household data
const defaultHouseholdData = {
  householdCode: "",
  surveyYear: new Date().getFullYear() + 543, // Thai year
  surveyRound: 1,
  surveyDate: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
  surveyTime: new Date().toTimeString().slice(0, 5), // HH:mm (24-hour format)
  houseNo: "",
  moo: "",
  village: "",
  provinceId: "1", // Sakon Nakhon
  amphoeId: "",
  tambonId: "",
  lat: "",
  lng: "",
};

// ==================== HouseholdInfoSection Component ====================
const HouseholdInfoSection = ({
  householdData,
  onUpdate,
  amphoes,
  tambons,
  onOpenAmphoeModal,
  onOpenTambonModal,
  onOpenVillageModal,
}) => {
  // Get display names for selected items
  const selectedAmphoeName =
    amphoes?.find((a) => a.id === parseInt(householdData.amphoeId))?.name || "";
  const selectedTambonName =
    tambons?.find((t) => t.id === parseInt(householdData.tambonId))?.name || "";
  const selectedVillageName = householdData.village || "";

  return (
    <section className="space-y-8">
      {/* Main Header */}
      <div className="flex items-center gap-3 pb-4 border-b-2 border-blue-200">
        <div className="p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-lg">
          <Home size={24} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold text-blue-900">
          ข้อมูลทั่วไปของครัวเรือน
        </h2>
      </div>

      {/* Info Banner */}
      <div className="bg-linear-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-5 rounded-r-lg shadow-sm">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Info size={18} className="text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm text-blue-900 leading-relaxed">
              <strong className="text-blue-700">ข้อมูลครัวเรือน</strong> -
              กรุณากรอกข้อมูลครัวเรือนให้ครบถ้วน
              คุณสามารถบันทึกข้อมูลส่วนนี้ได้ทันทีโดยกดปุ่ม{" "}
              <strong className="text-blue-700">
                "💾 บันทึกข้อมูลครัวเรือน"
              </strong>{" "}
              ด้านล่าง
            </p>
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white p-6 rounded-xl border-2 border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-gray-200">
          <Home size={20} className="text-blue-600" />
          <h3 className="text-lg font-bold text-gray-800">ข้อมูลพื้นฐาน</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>รหัสครัวเรือน</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={householdData.householdCode || ""}
              onChange={(e) => onUpdate("householdCode", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น HH001"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ปีที่สำรวจ
            </label>
            <input
              type="number"
              value={householdData.surveyYear || ""}
              onChange={(e) => onUpdate("surveyYear", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น 2567"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ครั้งที่สำรวจ
            </label>
            <input
              type="number"
              value={householdData.surveyRound || ""}
              onChange={(e) => onUpdate("surveyRound", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น 1"
            />
          </div>
        </div>

        {/* Survey Date/Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              วันที่สำรวจ
            </label>
            <input
              type="date"
              value={householdData.surveyDate || ""}
              onChange={(e) => onUpdate("surveyDate", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>

        </div>
      </div>

      {/* Location Section */}
      {/* Location Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-blue-300">
          <MapPin size={20} className="text-blue-600" />
          <h3 className="text-lg font-bold text-blue-900">
            ที่ตั้งเชิงภูมิศาสตร์
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              บ้านเลขที่ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="10/2"
              value={householdData.houseNo || ""}
              onChange={(e) => onUpdate("houseNo", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              หมู่ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="1"
              value={householdData.moo || ""}
              onChange={(e) => onUpdate("moo", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              จังหวัด
            </label>
            <p className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg bg-blue-50 text-sm text-blue-900 font-medium flex items-center">
              สกลนคร
            </p>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              อำเภอ <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={onOpenAmphoeModal}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between"
            >
              <span className={selectedAmphoeName ? "text-gray-900" : "text-gray-400"}>
                {selectedAmphoeName || "เลือกอำเภอ"}
              </span>
              <MapPin size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ตำบล <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={onOpenTambonModal}
              disabled={!householdData.amphoeId}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={selectedTambonName ? "text-gray-900" : "text-gray-400"}>
                {selectedTambonName || "เลือกตำบล"}
              </span>
              <MapPin size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              หมู่บ้าน <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={onOpenVillageModal}
              disabled={!householdData.tambonId}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={selectedVillageName ? "text-gray-900" : "text-gray-400"}>
                {selectedVillageName || "เลือกหมู่บ้าน"}
              </span>
              <Home size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Map size={16} className="text-blue-500" />
              ละติจูด
            </label>
            <input
              type="text"
              placeholder="13.7563"
              value={householdData.lat || ""}
              onChange={(e) => onUpdate("lat", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Map size={16} className="text-blue-500" />
              ลองจิจูด
            </label>
            <input
              type="text"
              placeholder="100.5018"
              value={householdData.lng || ""}
              onChange={(e) => onUpdate("lng", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

// ==================== FormNavigation Component ====================
const FormNavigation = ({
  onSave,
  onCancel,
  loading,
  createSurvey,
  onCreateSurveyChange,
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center pt-10 mt-10 border-t-2 border-dashed border-gray-100">
      <div className="flex flex-col gap-3 w-full md:w-auto">

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-md hover:bg-gray-200 transition-all"
            disabled={loading}
          >
            ยกเลิก
          </button>
          <button
            onClick={onSave}
            disabled={loading}
            className="px-8 py-3 bg-[#003366] text-white font-bold rounded-md hover:bg-blue-800 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "⏳ กำลังบันทึก..." : "💾 บันทึกข้อมูลครัวเรือน"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== Main HouseholdFormPage Component ====================
const HouseholdFormPage = () => {
  // State
  const [householdData, setHouseholdData] = useState(defaultHouseholdData);
  const [loading, setLoading] = useState(false);
  const [amphoeModalOpen, setAmphoeModalOpen] = useState(false);
  const [tambonModalOpen, setTambonModalOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);
  const [createSurvey, setCreateSurvey] = useState(false);

  // Lookup data
  const lookupData = useLookupData();

  // Use address hooks
  const { data: amphoes } = useAmphoes();
  const { data: tambons } = useTambons(householdData.amphoeId);

  // Convert tambonId to number for villages query
  const tambonIdForQuery = householdData.tambonId
    ? Number(householdData.tambonId)
    : undefined;

  const { data: villages } = useVillages({
    tambonId: tambonIdForQuery,
    limit: 100,
  });

  // Reset form to default values
  const resetForm = useCallback(() => {
    setHouseholdData(defaultHouseholdData);
    setCreateSurvey(false);
  }, []);

  // Mutations
  const createHouseholdMutation = useCreateHousehold({
    onSuccess: (data) => {
      Swal.fire({ icon: "success", title: "บันทึกข้อมูลครัวเรือนเรียบร้อยแล้ว", timer: 2000, timerProgressBar: true, showConfirmButton: false });

      // If user wants to create survey, create it
      if (createSurvey) {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        const surveyRound = Math.ceil(currentMonth / 3);

        // Combine surveyDate and surveyTime into a single Date object
        let surveyDate = new Date();
        if (householdData.surveyDate) {
          // Parse date (YYYY-MM-DD)
          const dateParts = householdData.surveyDate.split("-");
          const year = parseInt(dateParts[0]);
          const month = parseInt(dateParts[1]) - 1; // Month is 0-indexed in JS
          const day = parseInt(dateParts[2]);

          // Parse time (HH:mm) if provided
          let hours = 0;
          let minutes = 0;
          if (householdData.surveyTime) {
            const timeParts = householdData.surveyTime.split(":");
            hours = parseInt(timeParts[0]);
            minutes = parseInt(timeParts[1]);
          }

          surveyDate = new Date(year, month, day, hours, minutes);
        }

        createSurveyMutation.mutate({
          surveyYear: householdData.surveyYear || currentYear + 543,
          surveyRound: householdData.surveyRound || surveyRound,
          householdId: data.id,
          surveyDate: surveyDate,
          surveyTime: householdData.surveyTime || null,
        });
      } else {
        // Reset form and stay on page
        setLoading(false);
        resetForm();
      }
    },
    onError: (error) => {
      Swal.fire({ icon: "error", title: "เกิดข้อผิดพลาด: " + error.message, confirmButtonColor: "#1e3a8a" });
    },
    onSettled: () => {
      if (!createSurvey) {
        setLoading(false);
      }
    },
  });

  const createSurveyMutation = useCreateSurvey({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "สร้างแบบสำรวจเรียบร้อยแล้ว", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      setLoading(false);
      resetForm();
    },
    onError: (error) => {
      Swal.fire({ icon: "error", title: "เกิดข้อผิดพลาด: " + error.message, confirmButtonColor: "#1e3a8a" });
      setLoading(false);
    },
  });

  // Handlers
  const updateHouseholdData = useCallback((field, value) => {
    setHouseholdData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleOpenAmphoeModal = useCallback(() => setAmphoeModalOpen(true), []);
  const handleOpenTambonModal = useCallback(() => setTambonModalOpen(true), []);
  const handleOpenVillageModal = useCallback(
    () => setVillageModalOpen(true),
    [],
  );

  const handleSelectAmphoe = useCallback(
    (amphoe) => {
      updateHouseholdData("amphoeId", amphoe.id);
      // Clear dependent fields
      updateHouseholdData("tambonId", "");
      updateHouseholdData("village", "");
      updateHouseholdData("zipCode", "");
    },
    [updateHouseholdData],
  );

  const handleSelectTambon = useCallback(
    (tambon) => {
      updateHouseholdData("tambonId", tambon.id);
      // Clear dependent fields
      updateHouseholdData("village", "");
      updateHouseholdData("zipCode", "");
    },
    [updateHouseholdData],
  );

  const handleSelectVillage = useCallback(
    (village) => {
      updateHouseholdData("village", village.name);
      updateHouseholdData("zipCode", village.zipCode || "");
    },
    [updateHouseholdData],
  );

const handleSave = async () => {
    // --- 1. Validate Household Code ---
    if (!householdData.householdCode?.trim()) {
      Swal.fire({ icon: "warning", title: "กรุณากรอกรหัสครัวเรือน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    // --- 2. Validate House No ---
    if (!householdData.houseNo?.trim()) {
      toastWarning("กรุณากรอกบ้านเลขที่");
      return;
    }

    // --- 3. Validate Moo ---
    if (!householdData.moo?.trim()) {
      toastWarning("กรุณากรอกหมู่ที่");
      return;
    }

    // --- 4. Validate Location (Amphoe, Tambon, Village) ---
    if (!householdData.amphoeId) {
      toastWarning("กรุณาเลือกอำเภอ");
      return;
    }

    if (!householdData.tambonId) {
      toastWarning("กรุณาเลือกตำบล");
      return;
    }

    if (!householdData.village?.trim()) {
      toastWarning("กรุณาเลือกหมู่บ้าน");
      return;
    }

    // --- Proceed with Saving ---
    setLoading(true);
    createHouseholdMutation.mutate({
      houseNo: householdData.houseNo,
      moo: householdData.moo,
      zipCode: householdData.zipCode || null,
      village: householdData.village,
      provinceId: householdData.provinceId || "1", // Default to Sakon Nakhon ID if needed
      amphoeId: parseInt(householdData.amphoeId),
      tambonId: parseInt(householdData.tambonId),
      lat: householdData.lat ? parseFloat(householdData.lat) : null,
      lng: householdData.lng ? parseFloat(householdData.lng) : null,
      householdCode: householdData.householdCode,
    });
  };

  const handleCancel = () => {
    resetForm();
  };

  if (lookupData.loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] pb-8">
      <main className="container mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow p-6 md:p-10 min-h-[600px]">
          <HouseholdInfoSection
            householdData={householdData}
            onUpdate={updateHouseholdData}
            amphoes={amphoes}
            tambons={tambons}
            onOpenAmphoeModal={handleOpenAmphoeModal}
            onOpenTambonModal={handleOpenTambonModal}
            onOpenVillageModal={handleOpenVillageModal}
          />

          <FormNavigation
            onSave={handleSave}
            onCancel={handleCancel}
            loading={loading}
            createSurvey={createSurvey}
            onCreateSurveyChange={setCreateSurvey}
          />
        </div>

        {/* Selector Modals */}
        <AmphoeSelectorModal
          isOpen={amphoeModalOpen}
          onClose={() => setAmphoeModalOpen(false)}
          onSelect={handleSelectAmphoe}
          selectedId={
            householdData.amphoeId ? parseInt(householdData.amphoeId) : null
          }
          amphoes={amphoes || []}
        />

        <TambonSelectorModal
          isOpen={tambonModalOpen}
          onClose={() => setTambonModalOpen(false)}
          onSelect={handleSelectTambon}
          selectedId={
            householdData.tambonId ? parseInt(householdData.tambonId) : null
          }
          tambons={tambons || []}
        />

        <VillageSelectorModal
          isOpen={villageModalOpen}
          onClose={() => setVillageModalOpen(false)}
          onSelect={handleSelectVillage}
          selectedId={null}
          villages={villages || []}
          tambonId={householdData.tambonId}
        />
      </main>
    </div>
  );
};

export default HouseholdFormPage;
