import { Link } from "react-router-dom";
import { FileQuestion, Home, AlertTriangle, ArrowLeft } from "lucide-react";

function NotFound() {
  return (
    // ใช้พื้นหลังสีเทาอ่อนแบบเดียวกับหน้า Login
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* แถบสีตกแต่งด้านบนสุด (Gradient Theme) */}
      <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-[#1e3a8a] via-[#fbbf24] to-[#1e3a8a] z-50"></div>

      <div className="max-w-md w-full z-10">
        {/* Card Container: ขอบบนสีทอง */}
        <div className="bg-white rounded-lg shadow-lg border-t-4 border-[#eab308] overflow-hidden">
          <div className="p-10 text-center">
            {/* Icon Graphic */}
            <div className="mb-6 relative inline-block">
              {/* วงกลมพื้นหลังจางๆ */}
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center border-4 border-white shadow-md mx-auto z-10 relative">
                <FileQuestion size={48} className="text-[#1e3a8a]" />
              </div>
              {/* ลวดลายตกแต่งด้านหลัง */}
              <div className="absolute top-0 -right-2 w-8 h-8 bg-[#eab308] rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute bottom-0 -left-2 w-6 h-6 bg-[#1e3a8a] rounded-full opacity-10"></div>
            </div>

            {/* รหัส Error ขนาดใหญ่ */}
            <h1
              className="text-6xl font-bold text-[#1e3a8a] mb-2 tracking-tighter"
              style={{ textShadow: "2px 2px 0px rgba(0,0,0,0.1)" }}
            >
              404
            </h1>

            {/* ข้อความแจ้งเตือน */}
            <h2 className="text-xl font-bold text-gray-800 mb-3">
              ไม่พบข้อมูลหน้าที่ท่านต้องการ
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-8 px-4">
              ขออภัย ระบบไม่พบ URL หรือข้อมูลที่ท่านระบุ <br />
              หน้าเพจอาจถูกย้าย ลบ หรือท่านอาจพิมพ์ที่อยู่ไม่ถูกต้อง
            </p>

            {/* ปุ่มดำเนินการ */}
            <div className="flex flex-col gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-[#1e3a8a] hover:bg-[#172554] text-white font-semibold rounded-md transition-all shadow-sm"
              >
                <Home size={18} />
                กลับสู่หน้าหลัก
              </Link>

              <button
                onClick={() => window.history.back()}
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-md transition-colors"
              >
                <ArrowLeft size={18} />
                ย้อนกลับ
              </button>
            </div>
          </div>

          {/* Footer Card: แสดงรหัส Error แบบ Technical */}
          <div className="bg-gray-50 border-t border-gray-200 py-3 px-6 flex items-center justify-center gap-2 text-xs text-gray-500 font-mono">
            <AlertTriangle size={14} className="text-[#eab308]" />
            <span>ERROR CODE: 404_PAGE_NOT_FOUND</span>
          </div>
        </div>

        {/* System Footer */}
        <div className="text-center mt-6"></div>
      </div>
    </div>
  );
}

export default NotFound;
