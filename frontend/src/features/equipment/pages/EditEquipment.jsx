import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  X,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Save,
  LayoutList,
  UploadCloud,
} from "lucide-react";
import { useEquipment, useUpdateEquipment } from "../hooks/use-equipment.js";
import { useEquipmentCategories } from "../../equipment-category/hooks/use-equipment-category.js";
import { useEquipmentTypes } from "../../equipment-type/hooks/use-equipment-type.js";
import { BASE_URL } from "../../../libs/axios.js";
import Swal from "sweetalert2";

const MAX_IMAGES = 5;

function EditEquipment() {
  const navigate = useNavigate();
  const { id } = useParams();

  // TanStack Query - equipment types & categories
  const { data: equipmentTypes = [], isLoading: isLoadingTypes } =
    useEquipmentTypes();
  const { data: categories = [], isLoading: isLoadingCategories } =
    useEquipmentCategories({});

  // Use query hook for equipment data
  const { data: equipment, isLoading } = useEquipment(id);

  // Use mutation hook with cache invalidation
  const updateMutation = useUpdateEquipment({
    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "แก้ไขข้อมูลครุภัณฑ์สำเร็จ",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
      navigate("/facility/staff/equipments");
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "ไม่สามารถแก้ไขข้อมูลครุภัณฑ์ได้";
      Swal.fire({
        icon: "error",
        title: msg,
        confirmButtonColor: "#1e3a8a",
      });
    },
  });

  const [formData, setFormData] = useState({
    code: "",
    equipmentTypeId: "",
    categoryId: "",
    status: "AVAILABLE",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [deleteImageIds, setDeleteImageIds] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);

  // Update form data when equipment data is loaded
  useEffect(() => {
    if (equipment) {
      setFormData({
        code: equipment.code || "",
        equipmentTypeId: equipment.equipmentType?.id || "",
        categoryId: equipment.category?.id || "",
        status: equipment.status?.name || "AVAILABLE",
      });
      setExistingImages(equipment.equipmentImages || []);
    }
  }, [equipment]);

  // Filter categories by selected equipment type
  const filteredCategories = formData.equipmentTypeId
    ? categories.filter((c) => c.typeId === parseInt(formData.equipmentTypeId))
    : categories;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEquipmentTypeChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      equipmentTypeId: e.target.value,
      categoryId: "", // Reset category when type changes
    }));
  };

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setFormData((prev) => ({
      ...prev,
      categoryId: categoryId,
    }));
  };

  const handleImageDelete = (imageId) => {
    setDeleteImageIds((prev) => [...prev, imageId]);
    setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  const handleNewImageChange = (e, targetIndex) => {
    const file = e.target.files[0];
    if (!file) return;

    const updatedImages = [...newImages];
    updatedImages[targetIndex] = file;
    setNewImages(updatedImages);

    const reader = new FileReader();
    reader.onloadend = () => {
      setNewImagePreviews((prev) => {
        const updated = [...prev];
        updated[targetIndex] = reader.result;
        return updated;
      });
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const removeNewImage = (index) => {
    setNewImages((prev) => {
      const updated = [...prev];
      updated[index] = null;
      return updated.filter(Boolean);
    });
    setNewImagePreviews((prev) => {
      const updated = [...prev];
      updated[index] = null;
      return updated.filter(Boolean);
    });
  };

  // Lightbox functions
  const openLightbox = (index, isNewImage = false) => {
    setCurrentImageIndex(index);
    setLightboxImages(isNewImage ? newImagePreviews : existingImages.map(img => `${BASE_URL}${img.url}`));
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? lightboxImages.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) =>
      prev === lightboxImages.length - 1 ? 0 : prev + 1
    );
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, lightboxImages.length]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate ข้อมูลจำเป็น
    if (!formData.code || !formData.equipmentTypeId) {
      Swal.fire({
        icon: "error",
        title: "กรุณากรอก รหัสครุภัณฑ์ และ หมวดหมู่ครุภัณฑ์หลัก",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    const payload = new FormData();

    payload.append("equipmentTypeId", parseInt(formData.equipmentTypeId));

    if (formData.categoryId) {
      payload.append("categoryId", parseInt(formData.categoryId));
    } else {
      payload.append("categoryId", "");
    }

    if (formData.status) payload.append("status", formData.status);

    // Add image IDs to delete
    if (deleteImageIds.length > 0) {
      payload.append("deleteImageIds", JSON.stringify(deleteImageIds));
    }

    // Add new images
    newImages.filter(Boolean).forEach((file) => {
      payload.append("images", file);
    });

    updateMutation.mutate({ id, data: payload });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1e3a8a] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-600">ไม่พบข้อมูลครุภัณฑ์</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <button
              onClick={() => navigate("/facility/staff/equipments")}
              className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm text-gray-600"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-bold text-[#1e3a8a] flex items-center gap-2">
              <Pencil className="text-[#eab308]" size={28} />
              แก้ไขครุภัณฑ์
            </h1>
          </div>
          <p className="text-gray-500 text-sm ml-12">
            แก้ไขข้อมูลครุภัณฑ์: {equipment.code}
          </p>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-lg shadow-md border-t-4 border-[#eab308]">
        <form onSubmit={handleSubmit}>
          <div className="p-8 space-y-8">
            {/* --- ส่วนที่ 1: ข้อมูลหลัก --- */}
            <div>
              <h2 className="text-lg font-bold text-[#1e3a8a] border-b-2 border-gray-100 pb-2 mb-6 flex items-center gap-2">
                <LayoutList size={20} />
                ข้อมูลทั่วไป
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    รหัสครุภัณฑ์
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    disabled
                    className="w-full px-3 py-2.5 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-600 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    รหัสครุภัณฑ์ไม่สามารถแก้ไขได้
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    หมวดหมู่ครุภัณฑ์หลัก <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="equipmentTypeId"
                    value={formData.equipmentTypeId}
                    onChange={handleEquipmentTypeChange}
                    required
                    disabled={isLoadingTypes}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:bg-white transition-all"
                  >
                    <option value="">-- เลือกหมวดหมู่หลัก --</option>
                    {equipmentTypes &&
                      equipmentTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    หมวดหมู่ครุภัณฑ์รอง
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleCategoryChange}
                    disabled={isLoadingCategories || !formData.equipmentTypeId}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:bg-white transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">-- เลือกหมวดหมู่รอย --</option>
                    {filteredCategories &&
                      filteredCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name} ({category.unit})
                        </option>
                      ))}
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    เลือกหมวดหมู่หลักก่อนเพื่อเลือกหมวดหมู่รอย
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    สถานะ
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:bg-white transition-all"
                  >
                    <option value="AVAILABLE">พร้อมให้ยืม</option>
                    <option value="BORROWED">ถูกยืม</option>
                    <option value="BROKEN">ชำรุด</option>
                    <option value="MAINTENANCE">ซ่อมบำรุง</option>
                    <option value="RETIRED">แทงจำหน่าย</option>
                  </select>
                </div>
              </div>
            </div>

            {/* --- ส่วนที่ 2: รูปภาพ --- */}
            <div>
              <h2 className="text-lg font-bold text-[#1e3a8a] border-b-2 border-gray-100 pb-2 mb-6 flex items-center gap-2 mt-4">
                <ImageIcon size={20} />
                รูปภาพประกอบ
              </h2>

              <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-gray-700">
                      รูปภาพประกอบ ({existingImages.length + newImages.filter(Boolean).length}/{MAX_IMAGES})
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      รูปที่ 1 จะแสดงเป็นรูปหลักในหน้ารายการ
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">
                    รองรับไฟล์ภาพ .jpg, .png
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
                  {/* Existing Images */}
                  {existingImages.map((img, idx) => (
                    <div key={`existing-${img.id}`} className="relative group aspect-square">
                      {idx === 0 && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                          <span className="bg-yellow-500 text-white text-[10px] px-2 py-0.5 rounded-full font-medium shadow-sm">
                            ⭐ รูปหลัก
                          </span>
                        </div>
                      )}
                      <div className="relative">
                        <img
                          src={`${BASE_URL}${img.url}`}
                          alt={`Existing ${idx + 1}`}
                          onClick={() => openLightbox(idx, false)}
                          className={`w-full h-full object-cover rounded-lg cursor-zoom-in shadow-sm group-hover:shadow-md transition-all ${
                            idx === 0 ? "border-2 border-yellow-400" : "border border-gray-200"
                          }`}
                        />
                        {idx === 0 && (
                          <div className="absolute top-2 left-2">
                            <span className="bg-yellow-500/90 text-white text-[9px] px-1.5 py-0.5 rounded font-medium backdrop-blur-sm">
                              ⭐ หลัก
                            </span>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleImageDelete(img.id)}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 hover:scale-110"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {/* New Images */}
                  {[...Array(MAX_IMAGES - existingImages.length)].map((_, index) => {
                    const actualIndex = existingImages.length + index;
                    const hasImage = newImagePreviews[index];
                    const isFirstSlot = actualIndex === 0;

                    return (
                      <div key={`new-${index}`} className="relative group aspect-square">
                        {isFirstSlot && !hasImage && existingImages.length === 0 && (
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                            <span className="bg-yellow-500 text-white text-[10px] px-2 py-0.5 rounded-full font-medium shadow-sm">
                              ⭐ รูปหลัก
                            </span>
                          </div>
                        )}
                        {hasImage ? (
                          <>
                            <div className="relative">
                              <img
                                src={newImagePreviews[index]}
                                alt={`New ${index + 1}`}
                                onClick={() => openLightbox(actualIndex, true)}
                                className={`w-full h-full object-cover rounded-lg cursor-zoom-in shadow-sm group-hover:shadow-md transition-all ${
                                  isFirstSlot ? "border-2 border-yellow-400" : "border border-gray-200"
                                }`}
                              />
                              {isFirstSlot && (
                                <div className="absolute top-2 left-2">
                                  <span className="bg-yellow-500/90 text-white text-[9px] px-1.5 py-0.5 rounded font-medium backdrop-blur-sm">
                                    ⭐ หลัก
                                  </span>
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeNewImage(index);
                              }}
                              className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 hover:scale-110"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <label className={`flex flex-col items-center justify-center w-full h-full border-2 border-dashed rounded-lg cursor-pointer transition-all group ${
                            isFirstSlot && existingImages.length === 0
                              ? "border-yellow-400 bg-yellow-50 hover:bg-yellow-100"
                              : "border-blue-300 bg-blue-50 hover:bg-blue-100"
                          }`}>
                            <div className="flex flex-col items-center justify-center">
                              <UploadCloud className={`mb-2 ${isFirstSlot ? "w-8 h-8 text-yellow-600" : "w-8 h-8 text-blue-500"}`} />
                              <p className={`text-xs font-medium ${isFirstSlot ? "text-yellow-700" : "text-blue-600"}`}>รูปที่ {actualIndex + 1}</p>
                              <p className="text-[10px] text-gray-500 mt-1">คลิกเพื่ออัปโหลด</p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleNewImageChange(e, index)}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="bg-gray-50 px-8 py-5 flex items-center justify-end gap-3 border-t border-gray-200 rounded-b-lg">
            <button
              type="button"
              onClick={() => navigate("/facility/staff/equipments/list")}
              className="px-6 py-2.5 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors shadow-sm"
              disabled={updateMutation.isPending}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-6 py-2.5 bg-[#1e3a8a] text-white rounded-md hover:bg-[#172554] font-medium transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {updateMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  กำลังบันทึก...
                </>
              ) : (
                <>
                  <Save size={18} />
                  บันทึกการแก้ไข
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && lightboxImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm transition-opacity"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-50"
          >
            <X className="w-8 h-8" />
          </button>

          {/* Navigation */}
          {lightboxImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrevious();
                }}
                className="absolute left-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-50"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all z-50"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}

          {/* Main Image */}
          <div
            className="relative max-w-7xl max-h-screen p-4 flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImages[currentImageIndex]}
              alt={`Preview ${currentImageIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
            />
            <div className="mt-4 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-white text-sm font-medium tracking-wide border border-white/10">
              ภาพที่ {currentImageIndex + 1} จาก {lightboxImages.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditEquipment;
