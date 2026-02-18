import Swal from "sweetalert2";

const THEME_COLORS = {
  primary: "#1e3a8a",
  primaryDark: "#172554",
  secondary: "#eab308",
  secondaryDark: "#ca8a04",
  danger: "#dc2626",
  success: "#16a34a",
  warning: "#f59e0b",
};

Swal.mixin({
  customClass: {
    popup: "font-sans rounded-xl shadow-2xl p-6",
    title: "text-xl font-bold text-gray-800 mb-2",
    htmlContainer: "text-gray-600 mb-4",
    confirmButton:
      "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors mx-1",
    denyButton:
      "px-6 py-2.5 bg-[#eab308] text-white rounded-lg font-semibold hover:bg-[#ca8a04] focus:outline-none focus:ring-2 focus:ring-[#eab308] focus:ring-offset-2 transition-colors mx-1",
    cancelButton:
      "px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-colors mx-1",
    input:
      "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm",
    actions: "flex gap-2 justify-center",
  },
  buttonsStyling: false,
});

/**
 * Show an alert message
 * @param {string} title - The title of the alert
 * @param {string} icon - 'success', 'error', 'warning', 'info', or 'question'
 * @param {string} text - Optional text content
 */
export function alert(title, icon = "info", text = "") {
  return Swal.fire({
    title,
    text,
    icon,
    confirmButtonText: "ตกลง",
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors",
    },
    buttonsStyling: false,
  });
}

/**
 * Show a success alert
 * @param {string} title - Success message
 */
export function alertSuccess(title) {
  return Swal.fire({
    title,
    icon: "success",
    confirmButtonText: "ตกลง",
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors",
    },
    buttonsStyling: false,
  });
}

/**
 * Show an error alert
 * @param {string|object} titleOrOptions - Error message (string) or options object
 * @param {string} text - Optional text content (used when titleOrOptions is string)
 */
export function alertError(titleOrOptions, text = "") {
  const options = typeof titleOrOptions === 'string'
    ? { title: titleOrOptions, text }
    : titleOrOptions;

  return Swal.fire({
    title: options.title,
    text: options.text || "",
    icon: "error",
    confirmButtonText: "ตกลง",
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors",
    },
    buttonsStyling: false,
  });
}

/**
 * Show a warning alert
 * @param {string} title - Warning message
 */
export function alertWarning(title) {
  return Swal.fire({
    title,
    icon: "warning",
    confirmButtonText: "ตกลง",
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors",
    },
    buttonsStyling: false,
  });
}

/**
 * Show an info alert
 * @param {string} title - Info message
 */
export function alertInfo(title) {
  return Swal.fire({
    title,
    icon: "info",
    confirmButtonText: "ตกลง",
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors",
    },
    buttonsStyling: false,
  });
}

/**
 * Show a confirmation dialog
 * @param {string} title - Confirmation title
 * @param {string} text - Confirmation text
 * @param {string} confirmText - Confirm button text (default: "ยืนยัน")
 * @param {string} cancelText - Cancel button text (default: "ยกเลิก")
 */
export function confirm(
  title,
  text = "",
  confirmText = "ยืนยัน",
  cancelText = "ยกเลิก"
) {
  return Swal.fire({
    title,
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-[#1e3a8a] text-white rounded-lg font-semibold hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 transition-colors mx-1",
      cancelButton:
        "px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-colors mx-1",
      actions: "flex gap-2 justify-center",
    },
    buttonsStyling: false,
  });
}

/**
 * Show a confirmation dialog with danger theme
 * @param {string} title - Confirmation title
 * @param {string} text - Confirmation text
 * @param {string} confirmText - Confirm button text (default: "ลบ")
 * @param {string} cancelText - Cancel button text (default: "ยกเลิก")
 */
export function confirmDanger(
  title,
  text = "",
  confirmText = "ลบ",
  cancelText = "ยกเลิก"
) {
  return Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    customClass: {
      confirmButton:
        "px-6 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors mx-1",
      cancelButton:
        "px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 transition-colors mx-1",
      actions: "flex gap-2 justify-center",
      popup: "font-sans rounded-xl shadow-2xl p-6",
    },
    buttonsStyling: false,
  });
}

/**
 * Show a prompt dialog
 * @param {string} title - Prompt title
 * @param {string} inputLabel - Label for the input field
 * @param {string} inputPlaceholder - Placeholder for the input
 * @param {string} inputValue - Initial value of the input
 */
export function prompt(
  title,
  inputLabel = "",
  inputPlaceholder = "",
  inputValue = ""
) {
  return Swal.fire({
    title,
    input: "text",
    inputLabel,
    inputPlaceholder,
    inputValue,
    showCancelButton: true,
    confirmButtonText: "ตกลง",
    cancelButtonText: "ยกเลิก",
    reverseButtons: true,
  });
}

export default Swal;
