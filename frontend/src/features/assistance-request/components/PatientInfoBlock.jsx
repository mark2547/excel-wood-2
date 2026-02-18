import { User, X } from "lucide-react";

/**
 * PatientInfoBlock - Display selected patient information
 *
 * @param {Object} patient - Patient data object
 * @param {Function} onChangeClick - Handler to change patient
 */
export default function PatientInfoBlock({ patient, onChangeClick }) {
  return (
    <div className="bg-white border border-gray-200 p-6 rounded-lg">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-[#1e3a8a] p-2 rounded-lg text-white">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1e3a8a]">ข้อมูลผู้ป่วย</h3>
              <p className="text-sm text-gray-600">รายละเอียดผู้ป่วยที่เลือก</p>
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">ชื่อ-นามสกุล</p>
              <p className="font-semibold text-gray-900">
                {patient.prefix?.name}{patient.firstName} {patient.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">เลขบัตรประชาชน</p>
              <p className="font-semibold text-gray-900">{patient.citizenId}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">อายุ</p>
              <p className="font-semibold text-gray-900">{patient.ageYears} ปี</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">เพศ</p>
              <p className="font-semibold text-gray-900">{patient.sex?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">เบอร์โทรศัพท์</p>
              <p className="font-semibold text-gray-900">{patient.phone || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">ประเภทผู้ป่วย</p>
              <p className="font-semibold text-gray-900">
                {patient.surveys?.[0]?.patientType?.name || "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">ความพิการ</p>
              <p className="font-semibold text-gray-900">
                {patient.surveys?.[0]?.disabilityType?.name || "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">บ้านเลขที่</p>
              <p className="font-semibold text-gray-900">-</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">หมู่ที่</p>
              <p className="font-semibold text-gray-900">{patient.moo || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">หมู่บ้าน</p>
              <p className="font-semibold text-gray-900">{patient.village?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">ตำบล</p>
              <p className="font-semibold text-gray-900">{patient.tambon?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">อำเภอ</p>
              <p className="font-semibold text-gray-900">{patient.amphoe?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">จังหวัด</p>
              <p className="font-semibold text-gray-900">สกลนคร</p>
            </div>
          </div>
        </div>

        {/* Change Button */}
        <button
          onClick={onChangeClick}
          className="ml-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
          title="เปลี่ยนผู้ป่วย"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
