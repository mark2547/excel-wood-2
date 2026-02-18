/**
 * Date formatting utilities for Thai language
 */

// Thai month abbreviations
const THAI_MONTH_ABBR = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

// Thai month full names
const THAI_MONTH_FULL = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

// Thai day names
const THAI_DAYS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

/**
 * Format date to Thai format: "20 ธ.ค. 2566"
 * @param {string|Date} date - ISO date string or Date object
 * @returns {string} Thai formatted date
 */
export function formatThaiDate(date) {
  if (!date) return "-";

  const d = typeof date === "string" ? new Date(date) : date;

  if (isNaN(d.getTime())) return "-";

  const day = d.getDate();
  const month = THAI_MONTH_ABBR[d.getMonth()];
  const year = d.getFullYear() + 543; // Convert to Buddhist year

  return `${day} ${month} ${year}`;
}

/**
 * Format date to Thai format with full month name: "20 ธันวาคม 2566"
 * @param {string|Date} date - ISO date string or Date object
 * @returns {string} Thai formatted date with full month
 */
export function formatThaiDateFull(date) {
  if (!date) return "-";

  const d = typeof date === "string" ? new Date(date) : date;

  if (isNaN(d.getTime())) return "-";

  const day = d.getDate();
  const month = THAI_MONTH_FULL[d.getMonth()];
  const year = d.getFullYear() + 543;

  return `${day} ${month} ${year}`;
}

/**
 * Format date to Thai format with day name: "ศ. 20 ธ.ค. 2566"
 * @param {string|Date} date - ISO date string or Date object
 * @returns {string} Thai formatted date with day name
 */
export function formatThaiDateWithDay(date) {
  if (!date) return "-";

  const d = typeof date === "string" ? new Date(date) : date;

  if (isNaN(d.getTime())) return "-";

  const dayName = THAI_DAYS[d.getDay()];
  const day = d.getDate();
  const month = THAI_MONTH_ABBR[d.getMonth()];
  const year = d.getFullYear() + 543;

  return `${dayName} ${day} ${month} ${year}`;
}

/**
 * Format date to ISO string for database
 * @param {number} day - Day of month
 * @param {number} month - Month (1-12)
 * @param {number} year - Thai year (e.g., 2566)
 * @returns {string} ISO date string
 */
export function toISODate(day, month, year) {
  const gregorianYear = year - 543;
  const date = new Date(gregorianYear, month - 1, day);
  return date.toISOString();
}
