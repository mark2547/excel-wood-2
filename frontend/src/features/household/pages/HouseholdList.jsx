import { useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Home,
  Users,
  MapPin,
  Edit,
  Trash2,
  Filter,
  X,
  ChevronDown,
  User,
} from "lucide-react";
import { useHouseholds, useDeleteHousehold } from "../hooks/use-households";
import { useAmphoes } from "../../../hooks/use-amphoes";
import { useTambons } from "../../../hooks/use-tambon";
import { useVillages } from "../../../hooks/use-village";
import AmphoeSelectorModal from "../../../components/AmphoeSelectorModal";
import TambonSelectorModal from "../../../components/TambonSelectorModal";
import VillageSelectorModal from "../../../components/VillageSelectorModal";
import Swal from "sweetalert2";
import { confirmDanger } from "../../../libs/sweetalert";

// ==================== FilterSection Component ====================
const FilterSection = ({
  filters,
  onUpdate,
  onClear,
  amphoes,
  tambons,
  onOpenAmphoeModal,
  onOpenTambonModal,
  onOpenVillageModal,
}) => {
  const selectedAmphoeName =
    amphoes?.find((a) => a.id === parseInt(filters.amphoeId))?.name || "";
  const selectedTambonName =
    tambons?.find((t) => t.id === parseInt(filters.tambonId))?.name || "";
  const selectedVillageName = filters.villageName || "";

  const hasActiveFilters = useMemo(
    () =>
      !!filters.amphoeId ||
      !!filters.tambonId ||
      !!filters.villageName ||
      !!filters.householdCode ||
      !!filters.citizenId,
    [filters]
  );

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200 shadow-sm mb-6">
      <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-blue-300">
        <Filter size={20} className="text-blue-600" />
        <h3 className="text-lg font-bold text-blue-900">ตัวกรองข้อมูล</h3>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="ml-auto px-3 py-1 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-1"
          >
            <X size={14} />
            ล้างตัวกรอง
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Household Code */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Home size={14} className="text-blue-500" />
            รหัสครัวเรือน
          </label>
          <input
            type="text"
            placeholder="เช่น HH001"
            value={filters.householdCode || ""}
            onChange={(e) => onUpdate("householdCode", e.target.value)}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
          />
        </div>

        {/* Citizen ID */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <User size={14} className="text-blue-500" />
            เลขบัตรประชาชน
          </label>
          <input
            type="text"
            placeholder="13 หลัก"
            value={filters.citizenId || ""}
            onChange={(e) => onUpdate("citizenId", e.target.value)}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400"
          />
        </div>

        {/* Amphoe */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <MapPin size={14} className="text-blue-500" />
            อำเภอ
          </label>
          <button
            type="button"
            onClick={onOpenAmphoeModal}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between"
          >
            <span className={selectedAmphoeName ? "text-gray-900" : "text-gray-400"}>
              {selectedAmphoeName || "เลือกอำเภอ"}
            </span>
            <ChevronDown size={16} className="text-gray-400 shrink-0" />
          </button>
        </div>

        {/* Tambon */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <MapPin size={14} className="text-blue-500" />
            ตำบล
          </label>
          <button
            type="button"
            onClick={onOpenTambonModal}
            disabled={!filters.amphoeId}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className={selectedTambonName ? "text-gray-900" : "text-gray-400"}>
              {selectedTambonName || "เลือกตำบล"}
            </span>
            <ChevronDown size={16} className="text-gray-400 shrink-0" />
          </button>
        </div>

        {/* Village */}
        <div className="space-y-2 md:col-span-2 lg:col-span-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Home size={14} className="text-blue-500" />
            หมู่บ้าน
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenVillageModal}
              disabled={!filters.tambonId}
              className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 hover:border-gray-400 cursor-pointer flex items-center justify-between disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={selectedVillageName ? "text-gray-900" : "text-gray-400"}>
                {selectedVillageName || "เลือกหมู่บ้าน"}
              </span>
              <ChevronDown size={16} className="text-gray-400 shrink-0" />
            </button>
            {selectedVillageName && (
              <button
                onClick={() => onUpdate("villageName", "")}
                className="px-3 py-2 text-red-500 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== HouseholdCard Component ====================
const HouseholdCard = ({ household, onEdit, onDelete, onView }) => {
  const memberCount = household.members?.length || 0;

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all duration-200">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <Home size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                {household.householdCode || household.household_code}
              </h3>
              <p className="text-sm text-gray-500">
                {household.houseNo || household.house_no}
                {household.moo ? ` หมู่ ${household.moo}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onView(household.id)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="ดูรายละเอียด"
            >
              <Users size={18} />
            </button>
            <button
              onClick={() => onEdit(household)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="แก้ไข"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => onDelete(household)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="ลบ"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-start gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
          <MapPin size={16} className="text-gray-500 shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700">
            บ้าน{household.village || "-"}
            {household.tambon?.name || household.tambon?.TambonThaiName
              ? ` ต.${household.tambon.name || household.tambon.TambonThaiName}`
              : ""}
            {household.amphoe?.name || household.amphoe?.AmpThaiName
              ? ` อ.${household.amphoe.name || household.amphoe.AmpThaiName}`
              : ""}
          </p>
        </div>

        {/* Members Info */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
            <Users size={16} className="text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              สมาชิก {memberCount} คน
            </span>
          </div>
          {household.lat && household.lng && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg">
              <MapPin size={16} className="text-green-600" />
              <span className="text-xs text-green-700">
                {household.lat.toFixed(4)}, {household.lng.toFixed(4)}
              </span>
            </div>
          )}
        </div>

        {/* Members Preview */}
        {household.members && household.members.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-2">สมาชิกในครัวเรือน:</p>
            <div className="flex flex-wrap gap-2">
              {household.members.slice(0, 3).map((member) => (
                <span
                  key={member.id}
                  className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700"
                >
                  {member.prefix?.name || ""} {member.firstName || member.first_name}{" "}
                  {household.headMemberId === member.id && (
                    <span className="text-yellow-600 ml-1">★</span>
                  )}
                </span>
              ))}
              {household.members.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-500">
                  +{household.members.length - 3} คน
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== Main HouseholdList Component ====================
const HouseholdList = () => {
  const navigate = useNavigate();

  // State for filters
  const [filters, setFilters] = useState({
    householdCode: "",
    citizenId: "",
    amphoeId: "",
    tambonId: "",
    villageName: "",
  });
  const [amphoeModalOpen, setAmphoeModalOpen] = useState(false);
  const [tambonModalOpen, setTambonModalOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);

  // Query - fetch all households once (no text filters)
  // Only use location filters for API query
  const apiFilters = useMemo(
    () => ({
      amphoeId: filters.amphoeId,
      tambonId: filters.tambonId,
      villageName: filters.villageName,
    }),
    [filters.amphoeId, filters.tambonId, filters.villageName]
  );

  const { data: householdsData, isLoading } = useHouseholds(apiFilters);
  const { data: amphoes } = useAmphoes(1); // Sakon Nakhon
  const { data: tambons } = useTambons(filters.amphoeId);

  // Convert tambonId to number for villages query
  const tambonIdForQuery = filters.tambonId ? Number(filters.tambonId) : undefined;
  const { data: villages } = useVillages({
    tambonId: tambonIdForQuery,
    limit: 100,
  });

  // Client-side filtering for text search
  const filteredHouseholds = useMemo(() => {
    let result = householdsData?.data || [];

    // Filter by household code
    if (filters.householdCode) {
      const searchLower = filters.householdCode.toLowerCase();
      result = result.filter((h) =>
        (h.householdCode || h.household_code || "").toLowerCase().includes(searchLower)
      );
    }

    // Filter by citizen ID (search in members)
    if (filters.citizenId) {
      result = result.filter((h) =>
        h.members?.some((m) => (m.citizenId || m.citizen_id || "").includes(filters.citizenId))
      );
    }

    return result;
  }, [householdsData, filters.householdCode, filters.citizenId]);

  // Mutations
  const deleteHouseholdMutation = useDeleteHousehold({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "ลบข้อมูลครัวเรือนเรียบร้อยแล้ว",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด: " + error.message,
        confirmButtonColor: "#1e3a8a",
      });
    },
  });

  // Handlers
  const updateFilter = useCallback((field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));

    // Clear dependent filters when clearing parent
    if (field === "amphoeId" && !value) {
      setFilters((prev) => ({ ...prev, amphoeId: "", tambonId: "", villageName: "" }));
    }
    if (field === "tambonId" && !value) {
      setFilters((prev) => ({ ...prev, tambonId: "", villageName: "" }));
    }
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      householdCode: "",
      citizenId: "",
      amphoeId: "",
      tambonId: "",
      villageName: "",
    });
  }, []);

  const handleOpenAmphoeModal = useCallback(() => setAmphoeModalOpen(true), []);
  const handleOpenTambonModal = useCallback(() => setTambonModalOpen(true), []);
  const handleOpenVillageModal = useCallback(() => setVillageModalOpen(true), []);

  const handleSelectAmphoe = useCallback(
    (amphoe) => {
      updateFilter("amphoeId", amphoe.id);
      updateFilter("tambonId", "");
      updateFilter("villageName", "");
    },
    [updateFilter]
  );

  const handleSelectTambon = useCallback(
    (tambon) => {
      updateFilter("tambonId", tambon.id);
      updateFilter("villageName", "");
    },
    [updateFilter]
  );

  const handleSelectVillage = useCallback(
    (village) => {
      updateFilter("villageName", village.name);
    },
    [updateFilter]
  );

  const handleAddHousehold = () => {
    navigate("/facility/staff/household-form");
  };

  const handleViewHousehold = (id) => {
    navigate(`/facility/staff/household/${id}`);
  };

  // --- UPDATED EDIT HANDLE ---
  const handleEditHousehold = (household) => {
    // Navigate to the UpdateHouseholdFormPage via ID
    navigate(`/facility/staff/household/edit/${household.id}`);
  };

  const handleDeleteHousehold = async (household) => {
    const result = await confirmDanger(
      "ยืนยันการลบข้อมูล?",
      `คุณต้องการลบครัวเรือน ${household.householdCode || household.household_code} ใช่หรือไม่?`
    );

    if (result.isConfirmed) {
      deleteHouseholdMutation.mutate(household.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7f9] py-8 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] pb-8">
      <main className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <Home size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                จัดการข้อมูลครัวเรือน
              </h1>
              <p className="text-gray-600">
                ค้นหาและจัดการข้อมูลครัวเรือน
              </p>
            </div>
          </div>
          <button
            onClick={handleAddHousehold}
            className="px-6 py-3 bg-[#003366] text-white font-bold rounded-md hover:bg-blue-800 transition-all shadow-lg flex items-center gap-2"
          >
            <Plus size={20} />
            เพิ่มครัวเรือน
          </button>
        </div>

        {/* Filters */}
        <FilterSection
          filters={filters}
          onUpdate={updateFilter}
          onClear={clearFilters}
          amphoes={amphoes}
          tambons={tambons}
          onOpenAmphoeModal={handleOpenAmphoeModal}
          onOpenTambonModal={handleOpenTambonModal}
          onOpenVillageModal={handleOpenVillageModal}
        />

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-600">
            พบข้อมูลทั้งหมด <span className="font-bold text-blue-900">{filteredHouseholds.length}</span> ครัวเรือน
          </p>
        </div>

        {/* Household List */}
        {filteredHouseholds.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHouseholds.map((household) => (
              <HouseholdCard
                key={household.id}
                household={household}
                onEdit={handleEditHousehold}
                onDelete={handleDeleteHousehold}
                onView={handleViewHousehold}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-12 text-center">
            <Home size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">ไม่พบข้อมูลครัวเรือน</p>
            <p className="text-gray-400 text-sm mt-2">
              ลองปรับตัวกรองหรือเพิ่มข้อมูลครัวเรือนใหม่
            </p>
          </div>
        )}

        {/* Selector Modals */}
        <AmphoeSelectorModal
          isOpen={amphoeModalOpen}
          onClose={() => setAmphoeModalOpen(false)}
          onSelect={handleSelectAmphoe}
          selectedId={filters.amphoeId ? parseInt(filters.amphoeId) : null}
          amphoes={amphoes || []}
        />

        <TambonSelectorModal
          isOpen={tambonModalOpen}
          onClose={() => setTambonModalOpen(false)}
          onSelect={handleSelectTambon}
          selectedId={filters.tambonId ? parseInt(filters.tambonId) : null}
          tambons={tambons || []}
        />

        <VillageSelectorModal
          isOpen={villageModalOpen}
          onClose={() => setVillageModalOpen(false)}
          onSelect={handleSelectVillage}
          selectedId={null}
          villages={villages || []}
          tambonId={filters.tambonId}
        />
      </main>
    </div>
  );
};

export default HouseholdList;