import { useCallback, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Added for routing
import { Home, MapPin, Info, Map, Save, ArrowLeft } from "lucide-react";
import { useHousehold, useUpdateHousehold } from "../hooks/use-households"; // Changed hooks
import { useLookupData } from "../hooks/use-survey-lookup-data";
import Swal from "sweetalert2";
import { useAmphoes } from "../../../hooks/use-amphoes";
import { useTambons } from "../../../hooks/use-tambon";
import { useVillages } from "../../../hooks/use-village";
import AmphoeSelectorModal from "../../../components/AmphoeSelectorModal";
import TambonSelectorModal from "../../../components/TambonSelectorModal";
import VillageSelectorModal from "../../../components/VillageSelectorModal";

// ==================== HouseholdInfoSection Component ====================
// (Kept identical style to your Create page)
const HouseholdInfoSection = ({
  householdData,
  onUpdate,
  amphoes,
  tambons,
  onOpenAmphoeModal,
  onOpenTambonModal,
  onOpenVillageModal,
}) => {
  const selectedAmphoeName =
    amphoes?.find((a) => String(a.id) === String(householdData.amphoeId))?.name || "";
  const selectedTambonName =
    tambons?.find((t) => String(t.id) === String(householdData.tambonId))?.name || "";
  const selectedVillageName = householdData.village || "";

  return (
    <section className="space-y-8">
      {/* Main Header */}
      <div className="flex items-center gap-3 pb-4 border-b-2 border-blue-200">
        <div className="p-3 bg-linear-to-br from-orange-500 to-orange-600 rounded-lg">
          <Home size={24} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold text-blue-900">
          แก้ไขข้อมูลครัวเรือน
        </h2>
      </div>

      {/* Info Banner - Adjusted text for Edit mode */}
      <div className="bg-linear-to-r from-orange-50 to-amber-50 border-l-4 border-orange-500 p-5 rounded-r-lg shadow-sm">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Info size={18} className="text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm text-orange-900 leading-relaxed">
              <strong className="text-orange-700">โหมดแก้ไขข้อมูล</strong> -
              คุณกำลังแก้ไขข้อมูลของครัวเรือนรหัส{" "}
              <strong className="underline">{householdData.householdCode}</strong>{" "}
              เมื่อแก้ไขเสร็จสิ้นกรุณากดปุ่ม{" "}
              <strong className="text-orange-700">
                "บันทึกการแก้ไข"
              </strong>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>รหัสครัวเรือน</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={householdData.householdCode || ""}
              onChange={(e) => onUpdate("householdCode", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 disabled:"
              placeholder="เช่น HH001"
              disabled ="disabled"
            />
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="bg-linear-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200 shadow-sm">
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
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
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
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

// ==================== FormNavigation Component ====================
const FormNavigation = ({ onSave, onCancel, loading }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center pt-10 mt-10 border-t-2 border-dashed border-gray-100">
      <div className="flex flex-col gap-3 w-full md:w-auto ml-auto">
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-md hover:bg-gray-200 transition-all flex items-center gap-2"
            disabled={loading}
          >
            <ArrowLeft size={20} />
            กลับ
          </button>
          <button
            onClick={onSave}
            disabled={loading}
            className="px-8 py-3 bg-orange-600 text-white font-bold rounded-md hover:bg-orange-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? "⏳ กำลังบันทึก..." : <><Save size={20} /> บันทึกการแก้ไข</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== Main UpdateHouseholdFormPage Component ====================
const UpdateHouseholdFormPage = () => {
  const { id } = useParams(); // Get ID from URL
  const navigate = useNavigate();

  // State
  const [householdData, setHouseholdData] = useState({}); // Start empty
  const [loading, setLoading] = useState(false);
  const [amphoeModalOpen, setAmphoeModalOpen] = useState(false);
  const [tambonModalOpen, setTambonModalOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);

  // 1. Fetch Existing Data
  const { data: existingData, isLoading: isFetching } = useHousehold(id);
  const lookupData = useLookupData();

  // Populate state when data is fetched
  useEffect(() => {
    if (existingData) {
      setHouseholdData({
        id: existingData.id,
        householdCode: existingData.householdCode || existingData.household_code,
        houseNo: existingData.houseNo || existingData.house_no,
        moo: existingData.moo,
        village: existingData.village,
        
        provinceId: existingData.provinceId || existingData.province?.id,
        amphoeId: existingData.amphoeId || existingData.amphoe?.id,
        tambonId: existingData.tambonId || existingData.tambon?.id,
        zipCode: existingData.zipCode || existingData.zip_code,
        lat: existingData.lat,
        lng: existingData.lng,
      });
    }
  }, [existingData]);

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

  // Mutations
  const updateHouseholdMutation = useUpdateHousehold({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "บันทึกการแก้ไขเรียบร้อยแล้ว",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => {
        navigate(-1); // Go back to the previous page
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: error.message,
        confirmButtonColor: "#1e3a8a",
      });
    },
    onSettled: () => {
      setLoading(false);
    },
  });

  // Handlers
  const updateHouseholdData = useCallback((field, value) => {
    setHouseholdData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleOpenAmphoeModal = useCallback(() => setAmphoeModalOpen(true), []);
  const handleOpenTambonModal = useCallback(() => setTambonModalOpen(true), []);
  const handleOpenVillageModal = useCallback(() => setVillageModalOpen(true), []);

  const handleSelectAmphoe = useCallback(
    (amphoe) => {
      updateHouseholdData("amphoeId", amphoe.id);
      updateHouseholdData("tambonId", "");
      updateHouseholdData("village", "");
      updateHouseholdData("zipCode", "");
    },
    [updateHouseholdData]
  );

  const handleSelectTambon = useCallback(
    (tambon) => {
      updateHouseholdData("tambonId", tambon.id);
      updateHouseholdData("village", "");
      updateHouseholdData("zipCode", "");
    },
    [updateHouseholdData]
  );

  const handleSelectVillage = useCallback(
    (village) => {
      updateHouseholdData("village", village.name);
      updateHouseholdData("zipCode", village.zipCode || "");
    },
    [updateHouseholdData]
  );

  const toastWarning = (msg) => {
    Swal.fire({ icon: "warning", title: msg, confirmButtonColor: "#f97316" });
  };

  const handleSave = async () => {
    // Validation
    if (!householdData.householdCode?.trim()) { return toastWarning("กรุณากรอกรหัสครัวเรือน"); }
    if (!householdData.houseNo?.trim()) { return toastWarning("กรุณากรอกบ้านเลขที่"); }
    if (!householdData.moo?.trim()) { return toastWarning("กรุณากรอกหมู่ที่"); }
    if (!householdData.amphoeId) { return toastWarning("กรุณาเลือกอำเภอ"); }
    if (!householdData.tambonId) { return toastWarning("กรุณาเลือกตำบล"); }
    if (!householdData.village?.trim()) { return toastWarning("กรุณาเลือกหมู่บ้าน"); }

    setLoading(true);
    
    // Call Update Mutation
    updateHouseholdMutation.mutate({
      id: id, // Pass the ID for the update endpoint
      data: {
        houseNo: householdData.houseNo,
        moo: householdData.moo,
        zipCode: householdData.zipCode || null,
        village: householdData.village,
        provinceId: householdData.provinceId || "1",
        amphoeId: parseInt(householdData.amphoeId),
        tambonId: parseInt(householdData.tambonId),
        lat: householdData.lat ? parseFloat(householdData.lat) : null,
        lng: householdData.lng ? parseFloat(householdData.lng) : null,
        householdCode: householdData.householdCode,
      }
    });
  };

  const handleCancel = () => {
    navigate(-1); // Go back
  };

  if (lookupData.loading || isFetching) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f4f7f9]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูลเดิม...</p>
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
          />
        </div>

        {/* Selector Modals */}
        <AmphoeSelectorModal
          isOpen={amphoeModalOpen}
          onClose={() => setAmphoeModalOpen(false)}
          onSelect={handleSelectAmphoe}
          selectedId={householdData.amphoeId ? parseInt(householdData.amphoeId) : null}
          amphoes={amphoes || []}
        />

        <TambonSelectorModal
          isOpen={tambonModalOpen}
          onClose={() => setTambonModalOpen(false)}
          onSelect={handleSelectTambon}
          selectedId={householdData.tambonId ? parseInt(householdData.tambonId) : null}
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

export default UpdateHouseholdFormPage;