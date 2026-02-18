import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, X } from "lucide-react";
import { useFacility, useUpdateFacility } from "../hooks/use-facility.js";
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

export default function EditFacility() {
  const navigate = useNavigate();
  const { id } = useParams();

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

  const [position, setPosition] = useState(null);
  const [mapCenter, setMapCenter] = useState([17.1967, 104.0833]);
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

  // Use query hook for facility data
  const { data: facility, isLoading } = useFacility(id);

  // Use mutation hook for updating facility
  const updateMutation = useUpdateFacility({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "แก้ไขข้อมูล รพ.สต. สำเร็จ", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      navigate("/central/admin/facilities");
    },
    onError: (err) => {
      console.log(err.response?.data?.message || err.message);
      Swal.fire({ icon: "error", title: err.response?.data?.message || err.message || "ไม่สามารถแก้ไขข้อมูล รพ.สต. ได้", confirmButtonColor: "#1e3a8a" });
    },
  });

  // Update form data when facility data is loaded
  useEffect(() => {
    if (facility) {
      setFormData({
        name: facility.name || "",
        code: facility.code || "",
        provinceId: facility.provinceId || "",
        amphoeId: facility.amphoeId || "",
        tambonId: facility.tambonId || "",
        latitude: facility.latitude,
        longitude: facility.longitude,
      });

      if (facility.latitude && facility.longitude) {
        setPosition([facility.latitude, facility.longitude]);
        setMapCenter([facility.latitude, facility.longitude]);
        setMapZoom(13);
      }
    }
  }, [facility]);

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
    updateMutation.mutate({ id, data: formData });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-3 border-gray-200 border-t-[#1e3a8a]"></div>
          <p className="mt-2 text-sm text-[#1e3a8a] font-medium">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/central/admin/facilities")}
          className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">แก้ไข รพ.สต.</h1>
          <p className="text-slate-600 mt-1">แก้ไขข้อมูลหน่วยบริการราย</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              ข้อมูลพื้นฐาน
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  ชื่อ รพ.สต. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="ระบุชื่อ รพ.สต."
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  รหัส รพ.สต. <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleInputChange}
                  maxLength={5}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="ระบุรหัส รพ.สต. (5 หลัก)"
                />
                {errors.code && (
                  <p className="text-red-500 text-sm mt-1">{errors.code}</p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  ต้องเป็นตัวเลข 5 หลัก
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              ที่อยู่
            </h2>
            <input
              type="hidden"
              name="provinceId"
              value={formData.provinceId || ""}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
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
                  <p className="text-red-500 text-sm mt-1">{errors.amphoeId}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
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
                  <p className="text-red-500 text-sm mt-1">{errors.tambonId}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              ตำแหน่งบนแผนที่ <span className="text-red-500">*</span>
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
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
                    className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    ล้างตำแหน่ง
                  </button>
                )}
              </div>

              {/* Manual coordinate input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Latitude <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    step="any"
                    value={formData.latitude ?? ""}
                    onChange={(e) => handleCoordinateChange("latitude", e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="เช่น 17.1967"
                  />
                  {errors.latitude && (
                    <p className="text-red-500 text-sm mt-1">{errors.latitude}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Longitude <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    step="any"
                    value={formData.longitude ?? ""}
                    onChange={(e) => handleCoordinateChange("longitude", e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="เช่น 104.0833"
                  />
                  {errors.longitude && (
                    <p className="text-red-500 text-sm mt-1">{errors.longitude}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-4 text-sm">
                <div className="flex-1">
                  <span className="text-slate-600">Latitude: </span>
                  <span className="font-mono font-medium">
                    {formData.latitude !== null && formData.latitude !== undefined
                      ? String(formData.latitude)
                      : "-"}
                  </span>
                </div>
                <div className="flex-1">
                  <span className="text-slate-600">Longitude: </span>
                  <span className="font-mono font-medium">
                    {formData.longitude !== null && formData.longitude !== undefined
                      ? String(formData.longitude)
                      : "-"}
                  </span>
                </div>
              </div>
              <div
                style={{ height: "500px" }}
                className="relative rounded-md overflow-hidden border border-slate-300 z-0"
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
              <p className="text-xs text-slate-500">
                คลิกบนแผนที่เพื่อปักหมุด หรือลาก marker เพื่อปรับตำแหน่ง
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate("/central/admin/facilities")}
              className="px-6 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-slate-400"
            >
              {updateMutation.isPending ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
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
    </div>
  );
}
