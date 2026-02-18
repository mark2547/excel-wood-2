import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, X, Hospital, Building2, Map } from "lucide-react";
import { useCreateFacility } from "../hooks/use-facility.js";
import { useAmphoes } from "../../../hooks/use-amphoes";
import { useTambons } from "../../../hooks/use-tambon";
import Swal from "sweetalert2";
import AmphoeSelectorModal from "../../../components/AmphoeSelectorModal.jsx";
import TambonSelectorModal from "../../../components/TambonSelectorModal.jsx";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const selectedIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
  className: "filter-red",
});

function MapClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// Component to handle map resize using ResizeObserver
function MapResizeHandler() {
  const map = useMap();
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });

    resizeObserver.observe(containerRef.current);

    return () => resizeObserver.disconnect();
  }, [map]);

  return <div ref={containerRef} className="h-full w-full" />;
}

export default function CreateFacility() {
  const navigate = useNavigate();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [createdFacilityId, setCreatedFacilityId] = useState(null);

  // Use mutation hook with cache invalidation
  const createMutation = useCreateFacility({
    onSuccess: (result) => {
      setCreatedFacilityId(result.id);
      setShowAdminModal(true);
      Swal.fire({ icon: "success", title: "สร้าง รพ.สต. สำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
    },
    onError: (err) => {
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถสร้าง รพ.สต. ได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    provinceId: "",
    amphoeId: "",
    tambonId: "",
    latitude: null,
    longitude: null,
  });
  const [errors, setErrors] = useState({});

  // Map states
  const [position, setPosition] = useState(null);
  const [mapCenter, setMapCenter] = useState([17.1967, 104.0833]); // Sakon Nakhon
  const [mapZoom, setMapZoom] = useState(10);

  // Modal states
  const [showAmphoeModal, setShowAmphoeModal] = useState(false);
  const [showTambonModal, setShowTambonModal] = useState(false);

  // Use hooks for address data
  const { data: amphoes = [] } = useAmphoes();
  const { data: tambons = [] } = useTambons(formData.amphoeId);

  // Get selected names for display
  const selectedAmphoe = amphoes.find(a => a.id === formData.amphoeId);
  const selectedTambon = tambons.find(t => t.id === formData.tambonId);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Special handling for code field - only allow numbers, max 5 digits
    if (name === "code") {
      // Only allow digits
      const numericValue = value.replace(/\D/g, "");
      // Limit to 5 digits
      const truncatedValue = numericValue.slice(0, 5);
      handleChange(name, truncatedValue);
    } else {
      handleChange(name, value);
    }
  };

  const handleAmphoeSelect = (amphoe) => {
    handleChange("amphoeId", amphoe.id);
    handleChange("tambonId", "");
  };

  const handleTambonSelect = (tambon) => {
    handleChange("tambonId", tambon.id);
  };

  const handleMapClick = (lat, lng) => {
    setPosition([lat, lng]);
    handleChange("latitude", lat);
    handleChange("longitude", lng);
  };

  const handleCoordinateChange = (field, value) => {
    const numValue = parseFloat(value);

    // Save the value to formData (no range validation)
    if (!isNaN(numValue)) {
      handleChange(field, numValue);
    } else {
      handleChange(field, null);
    }

    // Update map marker only when both coordinates are valid numbers
    const lat = field === "latitude" ? numValue : formData.latitude;
    const lon = field === "longitude" ? numValue : formData.longitude;

    if (lat !== null && lon !== null && !isNaN(lat) && !isNaN(lon)) {
      setPosition([lat, lon]);
    } else {
      setPosition(null);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "กรุณาระบุชื่อ รพ.สต.";
    if (!formData.code) {
      newErrors.code = "กรุณาระบุรหัส รพ.สต.";
    } else if (formData.code.length !== 5) {
      newErrors.code = "รหัส รพ.สต. ต้องมี 5 หลัก";
    }
    if (!formData.amphoeId) newErrors.amphoeId = "กรุณาเลือกอำเภอ";
    if (!formData.tambonId) newErrors.tambonId = "กรุณาเลือกตำบล";
    if (formData.latitude === null || formData.latitude === undefined) newErrors.latitude = "กรุณาระบุ Latitude";
    if (formData.longitude === null || formData.longitude === undefined) newErrors.longitude = "กรุณาระบุ Longitude";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/central/admin/facilities?page=1")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
            <Hospital className="text-[#eab308]" size={28} />
            เพิ่ม รพ.สต.
          </h1>
          <p className="text-gray-500 mt-1 text-sm">สร้างหน่วยงานที่ให้บริการรายใหม่</p>
        </div>
      </div>

      {/* Form */}
      {!showAdminModal && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white border border-gray-200 p-6 rounded-lg">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-[#eab308] p-2 rounded-lg text-white">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลพื้นฐาน</h3>
                <p className="text-sm text-gray-600">กรอกข้อมูล รพ.สต.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ชื่อ รพ.สต. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder="ระบุชื่อ รพ.สต."
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  รหัส รพ.สต. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  maxLength={5}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  placeholder="ระบุรหัส รพ.สต. (5 หลัก)"
                />
                {errors.code && (
                  <p className="text-red-500 text-sm mt-1">{errors.code}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  ต้องเป็นตัวเลข 5 หลัก
                </p>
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
                <p className="text-sm text-gray-600">กรอกที่อยู่ อำเภอ และตำบล</p>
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
                          handleChange("amphoeId", "");
                          handleChange("tambonId", "");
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
                {errors.amphoeId && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.amphoeId}
                  </p>
                )}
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
                          handleChange("tambonId", "");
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
                {errors.tambonId && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.tambonId}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="bg-white border border-gray-200 p-6 rounded-lg">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-[#eab308] p-2 rounded-lg text-white">
                <Map className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#1e3a8a]">ตำแหน่งบนแผนที่</h3>
                <p className="text-sm text-gray-600">ระบุตำแหน่ง รพ.สต. บนแผนที่</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                  ตำแหน่งบนแผนที่
                </label>
                {position && (
                  <button
                    type="button"
                    onClick={() => {
                      setPosition(null);
                      handleChange("latitude", null);
                      handleChange("longitude", null);
                    }}
                    className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    ล้างตำแหน่ง
                  </button>
                )}
              </div>

              {/* Manual coordinate input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Latitude <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.latitude ?? ""}
                    onChange={(e) => handleCoordinateChange("latitude", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                    placeholder="เช่น 17.1967"
                  />
                  {errors.latitude && (
                    <p className="text-red-500 text-sm mt-1">{errors.latitude}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Longitude <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.longitude ?? ""}
                    onChange={(e) => handleCoordinateChange("longitude", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                    placeholder="เช่น 104.0833"
                  />
                  {errors.longitude && (
                    <p className="text-red-500 text-sm mt-1">{errors.longitude}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-4 text-sm">
                <div className="flex-1">
                  <span className="text-gray-600">Latitude: </span>
                  <span className="font-mono font-medium">
                    {formData.latitude !== null && formData.latitude !== undefined
                      ? String(formData.latitude)
                      : "-"}
                  </span>
                </div>
                <div className="flex-1">
                  <span className="text-gray-600">Longitude: </span>
                  <span className="font-mono font-medium">
                    {formData.longitude !== null && formData.longitude !== undefined
                      ? String(formData.longitude)
                      : "-"}
                  </span>
                </div>
              </div>
              <div
                style={{ height: "500px" }}
                className="relative rounded-lg overflow-hidden border border-gray-300 z-0"
              >
                <MapContainer
                  center={mapCenter}
                  zoom={mapZoom}
                  style={{ height: "100%", width: "100%", zIndex: 0 }}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapClickHandler onClick={handleMapClick} />
                  <MapController center={mapCenter} zoom={mapZoom} />
                  <MapResizeHandler />
                  {position && (
                    <Marker
                      position={position}
                      icon={selectedIcon}
                      draggable={true}
                      eventHandlers={{
                        dragend: (e) => {
                          const { lat, lng } = e.target.getLatLng();
                          setPosition([lat, lng]);
                          handleChange("latitude", lat);
                          handleChange("longitude", lng);
                        },
                      }}
                    />
                  )}
                </MapContainer>
                <style>{`.filter-red { filter: hue-rotate(140deg) saturate(3); }`}</style>
              </div>
              <p className="text-xs text-gray-500">
                คลิกบนแผนที่เพื่อปักหมุด หรือลาก marker เพื่อปรับตำแหน่ง
              </p>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/central/admin/facilities?page=1")}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-6 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#172554] disabled:bg-gray-400"
            >
              {createMutation.isPending ? "กำลังบันทึก..." : "สร้าง รพ.สต."}
            </button>
          </div>
        </form>
      )}

      {/* Admin Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 backdrop-blur-md flex items-center justify-center z-9999 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8 border-t-4 border-t-[#eab308]">
            <div className="w-16 h-16 bg-[#eab308] bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-[#eab308]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-[#1e3a8a] text-center mb-2">
              สร้างผู้ดูแลระบบ?
            </h3>
            <p className="text-gray-600 text-center mb-8">
              คุณต้องการสร้างผู้ดูแลระบบ (Admin) สำหรับ รพ.สต. นี้หรือไม่?
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => navigate("/central/admin/facilities?page=1")}
                className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-100"
              >
                ไม่สร้าง
              </button>
              <button
                onClick={() =>
                  navigate("/central/admin/facility-admins/create", {
                    state: { facilityId: createdFacilityId }
                  })
                }
                className="flex-1 px-6 py-3 bg-[#eab308] text-[#1e3a8a] rounded-lg font-semibold hover:bg-[#d97706] shadow-sm"
              >
                สร้าง Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selector Modals */}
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
    </div>
  );
}
