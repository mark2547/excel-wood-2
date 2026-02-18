// frontend/src/utils/image.js

// URL ของ Backend (ไม่ใช่ /api)
const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:8000";

export function getImageUrl(imagePath) {
  if (!imagePath) return "";

  // ถ้ามี http นำหน้าอยู่แล้ว (กรณีเก็บ full url)
  if (imagePath.startsWith("http")) return imagePath;

  // Database เก็บ: /uploads/equipments/xxx/file.jpg
  // เราแค่ต่อ Base URL เข้าไป
  return `${BASE_URL}${imagePath}`;
}

export function isValidEquipmentImagePath(imagePath) {
  if (!imagePath || typeof imagePath !== "string") return false;
  // เช็คเบื้องต้นว่ามีนามสกุลไฟล์ภาพไหม
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(imagePath);
}
