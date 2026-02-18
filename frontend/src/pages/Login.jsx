// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { LogIn, User, Lock, AlertCircle } from "lucide-react";
// import { useQueryClient } from "@tanstack/react-query";
// import useAuthStore from "../stores/auth-store";
// import { login as loginAPI } from "../services/auth-api";

// function Login() {
//   const navigate = useNavigate();
//   const login = useAuthStore((state) => state.login);
//   const queryClient = useQueryClient();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("11111111");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       const data = await loginAPI(username, password);

//       // Store in Zustand for LoginWrapper redirect check
//       login(data.user);

//       // Populate TanStack Query cache for usePermission
//       queryClient.setQueryData(['auth', 'me'], data);

//       navigate("/");
//     } catch (err) {
//       // Handle different error cases with user-friendly messages
//       if (err.response?.status === 401) {
//         setError("ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง");
//       } else if (err.response?.status === 403) {
//         setError("บัญชีผู้ใช้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ");
//       } else if (err.response?.status === 429) {
//         setError("พยายามเข้าสู่ระบบมากเกินไป กรุณารอสักครู่");
//       } else if (err.response?.data?.message) {
//         setError(err.response.data.message);
//       } else {
//         setError("เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     // พื้นหลังสีเทาอ่อน สไตล์ราชการยุคใหม่ สะอาดตา
//     <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-4 relative overflow-hidden">
//       {/* ลวดลายพื้นหลังจางๆ (Optional) */}
//       <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-[#1e3a8a] via-[#fbbf24] to-[#1e3a8a] z-50"></div>

//       <div className="w-full max-w-[420px] z-10">
//         {/* Header ส่วนตราสัญลักษณ์ */}
//         <div className="text-center mb-8">
//           {/* TODO: เปลี่ยน src เป็น path รูปตราครุฑ หรือ ตราจังหวัดสกลนคร (.png พื้นหลังใส) 
//                 ขนาดแนะนำประมาณ 100x100px 
//             */}
//           <div className="inline-flex items-center justify-center w-24 h-24 mb-4 drop-shadow-md">
//             {/* Placeholder ตราสัญลักษณ์ (ใช้วงกลมแทนชั่วคราวถ้ายังไม่มีรูป) */}
//             <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-[#eab308]/30 shadow-sm">
//               <img
//                 src="/assets/logo.jpg"
//                 alt="ตราสัญลักษณ์"
//                 className="w-14 h-14 object-contain"
//                 // กรณีไม่มีรูป ให้ใช้ Icon นี้แทนไปก่อน
//                 onError={(e) => {
//                   e.target.style.display = "none";
//                   e.target.parentElement.innerHTML =
//                     '<span class="text-3xl">🏛️</span>';
//                 }}
//               />
//             </div>
//           </div>

//           <h1 className="text-2xl font-bold text-[#1e3a8a] mb-1">
//             ระบบการแก้ปัญหาความยากจนทุกช่วงวัย
//           </h1>
//           <p className="text-gray-600 font-medium text-base">จังหวัดสกลนคร</p>
//         </div>

//         {/* Card Container */}
//         <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308]">
//           {" "}
//           {/* ขอบบนสีทอง */}
//           <div className="p-8">
//             <h2 className="text-xl font-bold text-gray-800 mb-6 border-l-4 border-[#1e3a8a] pl-3">
//               เข้าสู่ระบบปฏิบัติงาน
//             </h2>

//             <form className="space-y-6" onSubmit={handleSubmit}>
//               {/* Error Alert */}
//               {error && (
//                 <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start gap-3">
//                   <AlertCircle size={20} className="mt-0.5 shrink-0" />
//                   <p className="text-sm font-medium">{error}</p>
//                 </div>
//               )}

//               {/* Username */}
//               <div>
//                 <label
//                   htmlFor="username"
//                   className="block text-sm font-semibold text-gray-700 mb-1.5"
//                 >
//                   ชื่อผู้ใช้งาน
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <User size={18} className="text-gray-400" />
//                   </div>
//                   <input
//                     id="username"
//                     name="username"
//                     type="text"
//                     required
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-colors sm:text-sm font-medium"
//                     placeholder="ระบุชื่อผู้ใช้งาน"
//                     disabled={loading}
//                   />
//                 </div>
//               </div>

//               {/* Password */}
//               <div>
//                 <label
//                   htmlFor="password"
//                   className="block text-sm font-semibold text-gray-700 mb-1.5"
//                 >
//                   รหัสผ่าน
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Lock size={18} className="text-gray-400" />
//                   </div>
//                   <input
//                     id="password"
//                     name="password"
//                     type="password"
//                     required
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent transition-colors sm:text-sm font-medium"
//                     placeholder="ระบุรหัสผ่าน"
//                     disabled={loading}
//                   />
//                 </div>
//               </div>

//               {/* Submit Button */}
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-base font-bold text-white bg-[#1e3a8a] hover:bg-[#172554] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1e3a8a] disabled:opacity-70 disabled:cursor-not-allowed transition-all"
//               >
//                 {loading ? (
//                   <>
//                     <svg
//                       className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                     >
//                       <circle
//                         className="opacity-25"
//                         cx="12"
//                         cy="12"
//                         r="10"
//                         stroke="currentColor"
//                         strokeWidth="4"
//                       ></circle>
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       ></path>
//                     </svg>
//                     กำลังเข้าสู่ระบบ...
//                   </>
//                 ) : (
//                   "เข้าสู่ระบบ"
//                 )}
//               </button>
//             </form>

//             <div className="mt-6 flex items-center justify-center">
//               <button
//                 onClick={() => navigate("/")}
//                 className="text-sm text-gray-500 hover:text-[#1e3a8a] font-medium flex items-center gap-1 transition-colors"
//               >
//                 ← กลับหน้าหลัก
//               </button>
//             </div>
//           </div>
//           {/* Footer Card */}
//           <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 rounded-b-lg">
//             <p className="text-xs text-center text-gray-500 font-medium">
//               &copy; 2025 ระบบการแก้ปัญหาความยากจนทุกช่วงวัย จังหวัดสกลนคร
//               <br />
//               สงวนลิขสิทธิ์ตามกฎหมาย
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Footer System Info */}
//       <div className="absolute bottom-4 text-center w-full">
//         <p className="text-[10px] text-gray-400 font-medium">
//           System Version 1.0.0 | Secure Connection
//         </p>
//       </div>
//     </div>
//   );
// }

// export default Login;
