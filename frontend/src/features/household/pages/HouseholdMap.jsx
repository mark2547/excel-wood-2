import { useState, useEffect, useMemo } from "react";
import { Search, X } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useSearchParams, useNavigate } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ChevronLeft,
  MapPin,
  Filter,
} from "lucide-react";
import { FaMapMarkerAlt } from "react-icons/fa";

// Hooks from household feature
import { useMapData } from "../index.js";
import { useAmphoes } from "../../../hooks/use-amphoes.js";

// Components
import MapLegend from "../components/MapLegend.jsx";

// API and utilities
import { getMapHouseholds } from "../services/map-api.js";
import { alertError } from "../../../libs/sweetalert.js";

// Auth store
import useAuthStore from "../../../stores/auth-store.js";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom marker icon using House icon
const customMarkerIconRed = L.divIcon({
  className: "custom-marker",
  html: `
    <div style="
      width: 52px;
      height: 52px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
      color: #ea580c; /* You usually want to set a color for the icon */
    ">
      ${renderToStaticMarkup(<FaMapMarkerAlt size={35}  />)} 
    </div>
  `,
  iconSize: [52, 52],
  iconAnchor: [26, 52],
  popupAnchor: [0, -52],
});

const iconGreen = L.divIcon({
  className: "custom-marker-green",
  html: `
    <div style="
      width: 52px;
      height: 52px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
      color: #22c55e; /* Green color */
    ">
      ${renderToStaticMarkup(<FaMapMarkerAlt size={40} />)} 
    </div>
  `,
  iconSize: [52, 52],
  iconAnchor: [26, 52],
  popupAnchor: [0, -52],
});

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  return null;
}

function HouseholdMap() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Get filter values from URL
  const urlAmphoeId = searchParams.get("amphoeId") || "";
  const urlHouseholdCode = searchParams.get("householdCode") || "";
  const urlCitizenId = searchParams.get("citizenId") || "";

  // State
  const [showFilter, setShowFilter] = useState(true);
  const [mapCenter, setMapCenter] = useState([17.154606, 104.095959]);
  const [mapZoom, setMapZoom] = useState(9);
  const [searchInput, setSearchInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Fetch amphoes using hooks
  const { data: amphoes = [] } = useAmphoes();

  // Get current user from auth store
  const user = useAuthStore((state) => state.user);

  // Set default amphoeId based on user's facility amphoe (only if not already set in URL)
  useEffect(() => {
    if (!urlAmphoeId && user?.facility?.amphoe?.id) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("amphoeId", user.facility.amphoe.id.toString());
      setSearchParams(newParams);
    }
  }, []); // Run once on mount

  // Fetch household data
  // Unified search handler
  const handleUnifiedSearch = async (searchValue) => {
    if (!searchValue || !searchValue.trim()) {
      // Clear search
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("householdCode");
      newParams.delete("citizenId");
      setSearchParams(newParams);
      setSearchInput("");
      return;
    }

    setIsSearching(true);
    const trimmedValue = searchValue.trim();

    try {
      // Try householdCode first
      const householdResult = await getMapHouseholds({ householdCode: trimmedValue });

      // Support both response structures: { data: [...] } or [...]
      const households = Array.isArray(householdResult.data)
        ? householdResult.data
        : householdResult.data?.data || [];

      if (households.length > 0) {
        handleSearchSuccess(households, trimmedValue, 'householdCode');
        return;
      }

      // Try citizenId
      const citizenResult = await getMapHouseholds({ citizenId: trimmedValue });
      const citizenHouseholds = Array.isArray(citizenResult.data)
        ? citizenResult.data
        : citizenResult.data?.data || [];

      if (citizenHouseholds.length > 0) {
        handleSearchSuccess(citizenHouseholds, trimmedValue, 'citizenId');
        return;
      }

      // Both failed
      await handleSearchFailure(trimmedValue);

    } catch (error) {
      console.error('Search error:', error);
      await alertError({
        title: "เกิดข้อผิดพลาดในการค้นหา",
        text: "กรุณาลองใหม่อีกครั้ง"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSuccess = (households, value, searchType) => {
    console.log('🔍 Search success:', { searchType, value, householdsFound: households.length, households });
    const newParams = new URLSearchParams(searchParams);

    // Set appropriate URL param
    if (searchType === 'householdCode') {
      newParams.set("householdCode", value);
      newParams.delete("citizenId");
    } else {
      newParams.set("citizenId", value);
      newParams.delete("householdCode");
    }

    setSearchParams(newParams);

    // Auto-zoom to first household with coordinates
    // const firstWithCoords = households.find(h => h.lat && h.lng);
    // if (firstWithCoords) {
      setMapCenter([17.154606, 104.095959]);
      setMapZoom(20); // Close zoom for single household
  //   }
  };

  const handleSearchFailure = async (value) => {
    const isCitizenIdPattern = /^\d{13}$/.test(value);
    const isHouseholdCodePattern = value.includes('-');

    let title, text;

    if (isCitizenIdPattern) {
      title = `ไม่พบเลขบัตรประชาชน: ${value}`;
      text = `คุณระบุเลขบัตรประชาชน: ${value} ถูกต้องหรือไม่? โปรดตรวจสอบ`;
    } else if (isHouseholdCodePattern) {
      title = `ไม่พบรหัสครัวเรือน: ${value}`;
      text = `คุณระบุรหัสครัวเรือน: ${value} ถูกต้องหรือไม่? โปรดตรวจสอบ`;
    } else {
      // Ambiguous input
      title = `ไม่พบข้อมูล: ${value}`;
      text = `ไม่พบทั้งรหัสครัวเรือนและเลขบัตรประชาชน ${value} โปรดตรวจสอบและลองใหม่`;
    }

    await alertError({ title, text });
  };

  // Sync search input with URL params
  useEffect(() => {
    if (urlHouseholdCode) {
      setSearchInput(urlHouseholdCode);
    } else if (urlCitizenId) {
      setSearchInput(urlCitizenId);
    } else {
      setSearchInput("");
    }
  }, [urlHouseholdCode, urlCitizenId]);

  // Memoize filters to prevent unnecessary query invalidations
  const filters = useMemo(
    () => ({
      amphoeId: urlAmphoeId,
      householdCode: urlHouseholdCode,
      citizenId: urlCitizenId,
    }),
    [urlAmphoeId, urlHouseholdCode, urlCitizenId]
  );
  const { households, loading, error } = useMapData(filters);

  // Update map center/zoom based on selection
  // MUST be before early returns to satisfy Rules of Hooks
  useEffect(() => {
    if (urlAmphoeId) setMapZoom(11);

    // Center on first household with coordinates
    if (households && households.length > 0) {
      const firstWithCoords = households.find((h) => h.lat && h.lng);
      if (firstWithCoords && !urlAmphoeId) {
        setMapCenter([17.154606, 104.095959]);
        setMapZoom(10);
      }
    }
  }, [urlAmphoeId, households]);

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <p className="text-gray-800 font-medium">เกิดข้อผิดพลาด</p>
          <p className="text-gray-600 text-sm mt-1">{error.message || "ไม่สามารถโหลดข้อมูลแผนที่ได้"}</p>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-[#1e3a8a]"></div>
          <p className="mt-4 text-[#1e3a8a] font-['Sarabun'] font-medium">
            กำลังโหลดข้อมูล...
          </p>
        </div>
      </div>
    );
  }

  // Filter households to only those with coordinates
  const householdsWithCoords = households?.filter((h) => h.lat && h.lng) || [];

  return (
    <div className="flex h-full w-full overflow-hidden bg-slate-50 relative font-sans">
      {/* --- MAIN CONTENT (MAP) --- */}
      <main className="flex-1 relative z-0 h-full">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: "100%", width: "100%" }}
          zoomControl={true}
          scrollWheelZoom={true}
        >
          <MapUpdater center={mapCenter} zoom={mapZoom} />
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Household Markers */}
          {householdsWithCoords.map((household) => (
            <Marker
              key={household.id}
              position={[household.lat, household.lng]}
              icon={customMarkerIconRed}
            >
              <Popup>
                <div className="p-2">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {household.householdCode}
                  </h3>
                  <p className="text-sm text-gray-600">
                    หัวหน้าครัวเรือน: {household.headMember
                      ? `${household.headMember.prefix?.name || ""} ${
                          household.headMember.firstName
                        } ${household.headMember.lastName}`
                      : "-"}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    สมาชิก: {household._count?.members || 0} คน
                  </p>
                  <button
                    onClick={() => navigate(`/facility/staff/household/${household.id}`)}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ดูรายละเอียด →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Map Filter Panel */}
        {showFilter && (
          <div className="absolute top-4 right-4 z-1000 bg-white rounded-lg shadow-md border-t-4 border-[#eab308] max-w-sm w-full">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Filter size={18} className="text-gray-600" />
                  <h4 className="text-sm font-bold text-gray-800">ตัวกรอง</h4>
                </div>
                <button
                  onClick={() => setShowFilter(false)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title="ปิดตัวกรอง"
                >
                  <ChevronLeft size={20} className="text-gray-600" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Row 1: Province - Static Display */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      จังหวัด
                    </label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={14}
                      />
                      <div className="w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm text-gray-700">
                        สกลนคร
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 2: Amphoe Filter */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      อำเภอ
                    </label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={14}
                      />
                      <select
                        value={urlAmphoeId}
                        onChange={(e) => {
                          const newParams = new URLSearchParams(searchParams);
                          if (e.target.value) {
                            newParams.set("amphoeId", e.target.value);
                          } else {
                            newParams.delete("amphoeId");
                          }
                          setSearchParams(newParams);
                        }}
                        className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent appearance-none cursor-pointer"
                      >
                        <option value="">ทั้งหมด</option>
                        {amphoes.map((amphoe) => (
                          <option key={amphoe.id} value={amphoe.id}>
                            {amphoe.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Row 3: Unified Search Input */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      ค้นหา
                    </label>
                    <div className="relative">
                      <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={14}
                      />
                      <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => {
                          // Allow only numbers and dashes
                          const sanitizedValue = e.target.value.replace(/[^0-9-]/g, '');
                          setSearchInput(sanitizedValue);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleUnifiedSearch(searchInput);
                          }
                        }}
                        placeholder="รหัสครัวเรือน (001-02-001) หรือเลขบัตรประชาชน (13 หลัก)"
                        className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                        disabled={isSearching}
                      />
                      {isSearching && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-[#1e3a8a]"></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-end gap-2">
                    <button
                      onClick={() => handleUnifiedSearch(searchInput)}
                      disabled={isSearching || !searchInput.trim()}
                      className="px-4 py-2 bg-[#1e3a8a] hover:bg-[#1e40af] text-white rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSearching ? 'ค้นหา...' : 'ค้นหา'}
                    </button>
                    <button
                      onClick={() => {
                        setSearchInput("");
                        const newParams = new URLSearchParams(searchParams);
                        newParams.delete("householdCode");
                        newParams.delete("citizenId");
                        setSearchParams(newParams);
                      }}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
                    >
                      <X size={14} />
                      ล้าง
                    </button>
                  </div>
                </div>

                {/* Results count & Clear Filters */}
                <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                  <div className="text-xs text-gray-500">
                    ครัวเรือนทั้งหมด:{" "}
                    <span className="font-bold text-[#1e3a8a]">
                      {households.length.toLocaleString()}
                    </span>{" "}
                    หลัง
                  </div>
                  <button
                    onClick={() => {
                      const newParams = new URLSearchParams(searchParams);
                      newParams.delete("amphoeId");
                      setSearchParams(newParams);
                    }}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-medium transition-colors"
                  >
                    ล้างตัวกรอง
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Toggle Button */}
        {!showFilter && (
          <button
            onClick={() => setShowFilter(true)}
            className="absolute top-4 right-4 z-1000 bg-white text-gray-700 p-2.5 rounded-lg shadow-lg border border-gray-200 hover:bg-gray-50 transition-all"
            title="เปิดตัวกรอง"
          >
            <MapPin className="w-5 h-5" />
          </button>
        )}

        {/* Map Legend */}
        <MapLegend />
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');

        .animate-slide-in {
          animation: slideIn 0.3s ease-out forwards;
        }

        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        /* Scrollbar styling */
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}

export default HouseholdMap;
