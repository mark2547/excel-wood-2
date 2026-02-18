import { useEffect, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  MapPin,
  Info,
  Map,
} from "lucide-react";
import { useSurveyForm } from "../hooks/use-survey-form";
import { useLookupData } from "../hooks/use-survey-lookup-data";
import {
  useCreateHousehold,
  useCreateMember,
} from "../hooks/use-households.js";
import { useCreateSurvey } from "../hooks/use-surveys.js";
import Swal from "sweetalert2";

import { useAmphoes } from "../../../hooks/use-amphoes";
import { useTambons } from "../../../hooks/use-tambon";
import { useVillages } from "../../../hooks/use-village";
import AmphoeSelectorModal from "../../../components/AmphoeSelectorModal";
import TambonSelectorModal from "../../../components/TambonSelectorModal";
import VillageSelectorModal from "../../../components/VillageSelectorModal";

const FORM_STEPS = [
  { step: 1, subtitle: "Step 1", title: "ข้อมูลครัวเรือน" },
  { step: 2, subtitle: "Step 2", title: "รายละเอียดสมาชิก" },
  { step: 3, subtitle: "Step 3", title: "สรุปข้อมูล" },
];



// ==================== SurveyStepNav Component ====================
const SurveyStepNav = ({ currentStep, onStepChange, householdId }) => {
  return (
    <div className="bg-white rounded-t-lg shadow-sm border-b flex overflow-x-auto mb-6 top-0 z-10">
      {FORM_STEPS.map((step) => {
        const isCompleted = step.step === 1 ? householdId : false;

        return (
          <button
            key={step.step}
            onClick={() => onStepChange(step.step)}
            className={`flex-1 py-4 px-2 text-center min-w-[120px] relative transition-all ${
              currentStep === step.step
                ? "border-b-4 border-[#003366] text-[#003366] font-bold"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span className="block text-xs uppercase mb-1">
              {step.subtitle}
            </span>
            <span className="text-sm flex items-center justify-center gap-2">
              {step.title}
              {isCompleted && (
                <span className="text-green-500 text-lg" title="บันทึกแล้ว">
                  ✅
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// ==================== HouseholdInfoSection Component ====================
const HouseholdInfoSection = ({
  householdData,
  onUpdate,
  amphoes,
  tambons,
  onOpenAmphoeModal,
  onOpenTambonModal,
  onOpenVillageModal,
}) => {
  // Get display names for selected items
  const selectedAmphoeName =
    amphoes?.find((a) => a.id === parseInt(householdData.amphoeId))?.name || "";
  const selectedTambonName =
    tambons?.find((t) => t.id === parseInt(householdData.tambonId))?.name || "";
  const selectedVillageName = householdData.village || "";
  return (
    <section className="space-y-8">
      {/* Main Header */}
      <div className="flex items-center gap-3 pb-4 border-b-2 border-blue-200">
        <div className="p-3 bg-linear-to-br from-blue-500 to-blue-600 rounded-lg">
          <Home size={24} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold text-blue-900">
          ข้อมูลทั่วไปของครัวเรือน
        </h2>
      </div>

      {/* Info Banner */}
      <div className="bg-linear-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-5 rounded-r-lg shadow-sm">
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Info size={18} className="text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm text-blue-900 leading-relaxed">
              <strong className="text-blue-700">
                ส่วนที่ 1: ข้อมูลครัวเรือน
              </strong>{" "}
              - กรุณากรอกข้อมูลครัวเรือนให้ครบถ้วน
              คุณสามารถบันทึกข้อมูลส่วนนี้ได้ทันทีโดยกดปุ่ม{" "}
              <strong className="text-blue-700">
                "💾 บันทึกข้อมูลครัวเรือน"
              </strong>{" "}
              ด้านล่างหรือข้ามไปกรอกส่วนอื่นก่อนก็ได้
            </p>
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white p-6 rounded-xl border-2 border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-gray-200">
          <Home size={20} className="text-blue-600" />
          <h3 className="text-lg font-bold text-gray-800">ข้อมูลพื้นฐาน</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span>รหัสครัวเรือน</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={householdData.householdCode || ""}
              onChange={(e) => onUpdate("householdCode", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น HH001"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ปีที่สำรวจ
            </label>
            <input
              type="number"
              value={householdData.surveyYear || ""}
              onChange={(e) => onUpdate("surveyYear", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น 2567"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ครั้งที่สำรวจ
            </label>
            <input
              type="number"
              value={householdData.surveyRound || ""}
              onChange={(e) => onUpdate("surveyRound", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
              placeholder="เช่น 1"
            />
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="bg-linear-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-3 border-b-2 border-blue-300">
          <MapPin size={20} className="text-blue-600" />
          <h3 className="text-lg font-bold text-blue-900">
            ที่ตั้งเชิงภูมิศาสตร์
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              บ้านเลขที่
            </label>
            <input
              type="text"
              placeholder="10/2"
              value={householdData.houseNo || ""}
              onChange={(e) => onUpdate("houseNo", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              หมู่
            </label>
            <input
              type="text"
              placeholder="1"
              value={householdData.moo || ""}
              onChange={(e) => onUpdate("moo", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              จังหวัด
            </label>
            <p className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg bg-blue-50 text-sm text-blue-900 font-medium flex items-center">
              สกลนคร
            </p>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              อำเภอ
            </label>
            <button
              type="button"
              onClick={onOpenAmphoeModal}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400 cursor-pointer
                       flex items-center justify-between"
            >
              <span
                className={
                  selectedAmphoeName ? "text-gray-900" : "text-gray-400"
                }
              >
                {selectedAmphoeName || "เลือกอำเภอ"}
              </span>
              <MapPin size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              ตำบล
            </label>
            <button
              type="button"
              onClick={onOpenTambonModal}
              disabled={!householdData.amphoeId}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400 cursor-pointer
                       flex items-center justify-between
                       disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                className={
                  selectedTambonName ? "text-gray-900" : "text-gray-400"
                }
              >
                {selectedTambonName || "เลือกตำบล"}
              </span>
              <MapPin size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              หมู่บ้าน
            </label>
            <button
              type="button"
              onClick={onOpenVillageModal}
              disabled={!householdData.tambonId}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm text-left
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400 cursor-pointer
                       flex items-center justify-between
                       disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                className={
                  selectedVillageName ? "text-gray-900" : "text-gray-400"
                }
              >
                {selectedVillageName || "เลือกหมู่บ้าน"}
              </span>
              <Home size={16} className="text-gray-400 shrink-0" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              รหัสไปรษณีย์
            </label>
            <input
              type="text"
              placeholder="เลือกตำบลเพื่อแสดงรหัสไปรษณีย์"
              value={householdData.zipCode || ""}
              readOnly
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-gray-50 text-sm
                       cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Map size={16} className="text-blue-500" />
              ละติจูด
            </label>
            <input
              type="text"
              placeholder="13.7563"
              value={householdData.lat || ""}
              onChange={(e) => onUpdate("lat", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Map size={16} className="text-blue-500" />
              ลองจิจูด
            </label>
            <input
              type="text"
              placeholder="100.5018"
              value={householdData.lng || ""}
              onChange={(e) => onUpdate("lng", e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white text-sm 
                       focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                       transition-all duration-200 hover:border-gray-400"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

// ==================== SummarySection Component ====================
const SummarySection = ({ householdData, members, lookupData = {} }) => {
  return (
    <section className="space-y-8">
      <div className="text-center space-y-4 py-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full text-green-600 mb-4">
          <svg
            className="w-10 h-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-800">
          ตรวจสอบความถูกต้องก่อนบันทึก
        </h2>
      </div>

      {/* Info Banner */}
      <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-r-lg mb-6">
        <div className="flex items-start">
          <div className="shrink-0">
            <svg
              className="h-5 w-5 text-purple-500 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-purple-700">
              <strong>ส่วนที่ 3: สรุปข้อมูล</strong> -
              กรุณาตรวจสอบข้อมูลทั้งหมดให้ถูกต้อง เมื่อพร้อมแล้วกดปุ่ม{" "}
              <strong>"✅ ยืนยันบันทึกข้อมูลสำรวจ"</strong> ด้านล่าง
              เพื่อบันทึกและเสร็จสิ้นกระบวนการสำรวจ
            </p>
          </div>
        </div>
      </div>

      {/* Household Info Preview */}
      <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-bold text-blue-900 mb-4">
          ข้อมูลครัวเรือน
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-600">รหัสครัวเรือน:</span>
            <p className="font-bold">{householdData.householdCode || "-"}</p>
          </div>
          <div>
            <span className="text-gray-600">ปีที่สำรวจ:</span>
            <p className="font-bold">{householdData.surveyYear}</p>
          </div>
          <div>
            <span className="text-gray-600">ครั้งที่:</span>
            <p className="font-bold">{householdData.surveyRound}</p>
          </div>
          <div>
            <span className="text-gray-600">บ้านเลขที่:</span>
            <p className="font-bold">{householdData.houseNo || "-"}</p>
          </div>
          <div>
            <span className="text-gray-600">หมู่ที่:</span>
            <p className="font-bold">{householdData.moo || "-"}</p>
          </div>
          <div>
            <span className="text-gray-600">จังหวัด:</span>
            <p className="font-bold">สกลนคร</p>
          </div>
          <div>
            <span className="text-gray-600">หมู่บ้าน:</span>
            <p className="font-bold">{householdData.village || "-"}</p>
          </div>
          <div>
            <span className="text-gray-600">รหัสไปรษณีย์:</span>
            <p className="font-bold">{householdData.zipCode || "-"}</p>
          </div>
        </div>
      </div>

      {/* Members Preview */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          สมาชิกในครัวเรือน ({members.length} คน)
        </h3>
        <div className="space-y-4">
          {members.map((member, index) => (
            <div
              key={member.id}
              className="bg-white border rounded-lg p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-blue-900">
                  {index + 1}.{" "}
                  {lookupData?.prefixes?.find(
                    (p) => p.id === parseInt(member.prefixId),
                  )?.name || ""}{" "}
                  {member.firstName} {member.lastName}
                </h4>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    member.role === "HOUSEHOLD_HEAD"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {member.role === "HOUSEHOLD_HEAD"
                    ? "หัวหน้าครัวเรือน"
                    : "สมาชิก"}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">เพศ:</span>
                  <p className="font-semibold">
                    {lookupData?.sexes?.find(
                      (s) => s.id === parseInt(member.sexId),
                    )?.name || "-"}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">อายุ:</span>
                  <p className="font-semibold">{member.age || "-"} ปี</p>
                </div>
                <div>
                  <span className="text-gray-600">เดือน:</span>
                  <p className="font-semibold">{member.month || "-"} เดือน</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-8">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-bold text-blue-900 mb-2 uppercase">
            สรุปข้อมูลสมาชิก
          </h4>
          <ul className="text-sm space-y-2">
            <li className="flex justify-between">
              <span>จำนวนสมาชิกทั้งหมด</span>
              <span className="font-bold">{members.length} คน</span>
            </li>
            <li className="flex justify-between text-green-700">
              <span>หัวหน้าครัวเรือน</span>
              <span className="font-bold">
                {members.filter((m) => m.role === "HOUSEHOLD_HEAD").length} คน
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};

// ==================== FormNavigation Component ====================
const FormNavigation = ({
  currentStep,
  onPrevStep,
  onNextStep,
  onSaveHousehold,
  onSaveMembers,
  onSubmit,
  loading,
  householdId,
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center pt-10 mt-10 border-t-2 border-dashed border-gray-100">
      <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
        {/* Navigation Buttons */}
        <div className="flex gap-3">
          {currentStep > 1 && (
            <button
              onClick={onPrevStep}
              className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-md hover:bg-gray-200 transition-all"
              disabled={loading}
            >
              ← ย้อนกลับ
            </button>
          )}
          {currentStep < 3 && (
            <button
              onClick={onNextStep}
              className="px-6 py-3 bg-gray-100 text-gray-600 font-bold rounded-md hover:bg-gray-200 transition-all"
              disabled={loading}
            >
              ถัดไป →
            </button>
          )}
        </div>

        {/* Save Buttons */}
        <div className="flex gap-3">
          {/* Step 1: Save Household */}
          {currentStep === 1 && (
            <button
              onClick={onSaveHousehold}
              disabled={loading}
              className="flex-1 md:flex-none px-8 py-3 bg-[#003366] text-white font-bold rounded-md hover:bg-blue-800 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "⏳ กำลังบันทึก..."
                : householdId
                  ? "💾 อัปเดตข้อมูลครัวเรือน"
                  : "💾 บันทึกข้อมูลครัวเรือน"}
            </button>
          )}

          {/* Step 2: Save Members */}
          {currentStep === 2 && (
            <button
              onClick={onSaveMembers}
              disabled={loading}
              className="flex-1 md:flex-none px-8 py-3 bg-[#003366] text-white font-bold rounded-md hover:bg-blue-800 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "⏳ กำลังบันทึก..." : "💾 บันทึกข้อมูลสมาชิก"}
            </button>
          )}

          {/* Step 3: Submit Survey */}
          {currentStep === 3 && (
            <button
              onClick={onSubmit}
              disabled={loading}
              className="flex-1 md:flex-none px-8 py-3 bg-green-600 text-white font-bold rounded-md hover:bg-green-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "⏳ กำลังบันทึก..." : "✅ ยืนยันบันทึกข้อมูลสำรวจ"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== Main SurveyForm Component ====================
const SurveyForm = () => {
  const navigate = useNavigate();

  // Use custom hooks
  const surveyForm = useSurveyForm();
  const lookupData = useLookupData();

  // Use mutation hooks
  const createHouseholdMutation = useCreateHousehold({
    onSuccess: (data) => {
      surveyForm.setHouseholdId(data.data.id);
      Swal.fire({ icon: "success", title: "บันทึกข้อมูลครัวเรือนเรียบร้อยแล้ว", timer: 2000, timerProgressBar: true, showConfirmButton: false });
    },
    onError: (error) => {
      // Show backend error message as alert (modal) instead of toast
      const errorMessage = error.response?.data?.message || error.message;
      alertError({
        title: "เกิดข้อผิดพลาด",
        text: errorMessage,
      });
    },
    onSettled: () => {
      surveyForm.setLoading(false);
    },
  });

  const createMemberMutation = useCreateMember({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "บันทึกข้อมูลสมาชิกเรียบร้อยแล้ว", timer: 2000, timerProgressBar: true, showConfirmButton: false });
    },
    onError: (error) => {
      Swal.fire({ icon: "error", title: "เกิดข้อผิดพลาด: " + error.message, confirmButtonColor: "#1e3a8a" });
    },
    onSettled: () => {
      surveyForm.setLoading(false);
    },
  });

  const createSurveyMutation = useCreateSurvey({
    onSuccess: () => {
      Swal.fire({ icon: "success", title: "บันทึกข้อมูลสำรวจเรียบร้อยแล้ว", timer: 2000, timerProgressBar: true, showConfirmButton: false });
      setTimeout(() => navigate("/survey/dashboard"), 1500);
    },
    onError: (error) => {
      Swal.fire({ icon: "error", title: "เกิดข้อผิดพลาด: " + error.message, confirmButtonColor: "#1e3a8a" });
    },
    onSettled: () => {
      surveyForm.setLoading(false);
    },
  });

  // Use address hooks (for Sakon Nakhon - no provinceId needed)
  const { data: amphoes } = useAmphoes(); // Defaults to Sakon Nakhon, returns array directly

  const { data: tambons } = useTambons(surveyForm.householdData.amphoeId); // Returns array directly

  // Convert tambonId to number for villages query (only if truthy value exists)
  const tambonIdForQuery = surveyForm.householdData.tambonId
    ? Number(surveyForm.householdData.tambonId)
    : undefined;

  const { data: villages } = useVillages({
    tambonId: tambonIdForQuery,
    limit: 100,
  }); // Returns array directly

  // Modal states
  const [amphoeModalOpen, setAmphoeModalOpen] = useState(false);
  const [tambonModalOpen, setTambonModalOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);

  // Modal handlers
  const handleOpenAmphoeModal = useCallback(() => setAmphoeModalOpen(true), []);
  const handleOpenTambonModal = useCallback(() => setTambonModalOpen(true), []);
  const handleOpenVillageModal = useCallback(
    () => setVillageModalOpen(true),
    [],
  );

  const handleSelectAmphoe = useCallback(
    (amphoe) => {
      surveyForm.updateHouseholdData("amphoeId", amphoe.id);
      // Clear dependent fields
      surveyForm.updateHouseholdData("tambonId", "");
      surveyForm.updateHouseholdData("village", "");
      surveyForm.updateHouseholdData("zipCode", "");
    },
    [surveyForm],
  );

  const handleSelectTambon = useCallback(
    (tambon) => {
      surveyForm.updateHouseholdData("tambonId", tambon.id);
      // Clear dependent fields
      surveyForm.updateHouseholdData("village", "");
      surveyForm.updateHouseholdData("zipCode", "");
    },
    [surveyForm],
  );

  const handleSelectVillage = useCallback(
    (village) => {
      surveyForm.updateHouseholdData("village", village.name);
    },
    [surveyForm],
  );

  // Auto-add first member when entering section 2
  useEffect(() => {
    if (surveyForm.currentStep === 2 && surveyForm.members.length === 0) {
      surveyForm.addMember();
    }
  }, [surveyForm.currentStep, surveyForm.members.length]);

  // Save household data (Step 1)
  const saveHousehold = async () => {
    surveyForm.setLoading(true);
    createHouseholdMutation.mutate({
      householdCode: surveyForm.householdData.householdCode || null,
      houseNo: surveyForm.householdData.houseNo || null,
      moo: surveyForm.householdData.moo || null,
      zipCode: surveyForm.householdData.zipCode || null,
      village: surveyForm.householdData.village || null,
      provinceId: surveyForm.householdData.provinceId
        ? parseInt(surveyForm.householdData.provinceId)
        : null,
      amphoeId: surveyForm.householdData.amphoeId
        ? parseInt(surveyForm.householdData.amphoeId)
        : null,
      tambonId: surveyForm.householdData.tambonId
        ? parseInt(surveyForm.householdData.tambonId)
        : null,
      lat: surveyForm.householdData.lat
        ? parseFloat(surveyForm.householdData.lat)
        : null,
      lng: surveyForm.householdData.lng
        ? parseFloat(surveyForm.householdData.lng)
        : null,
    });
  };

  // Save members data (Step 2)
  const saveMembers = async () => {
    if (surveyForm.members.length === 0) {
      Swal.fire({ icon: "warning", title: "กรุณาเพิ่มข้อมูลสมาชิกอย่างน้อย 1 คน", confirmButtonColor: "#1e3a8a" });
      return;
    }
    if (!surveyForm.householdId) {
      Swal.fire({ icon: "warning", title: "กรุณาบันทึกข้อมูลครัวเรือนก่อน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    surveyForm.setLoading(true);

    // Create members sequentially
    for (const member of surveyForm.members) {
      await createMemberMutation.mutateAsync({
        householdId: parseInt(surveyForm.householdId),
        prefixId: member.prefixId ? parseInt(member.prefixId) : null,
        firstName: member.firstName,
        lastName: member.lastName,
        citizenId: member.citizenId || null,
        phone: member.phone || null,
        sexId: parseInt(member.sexId),
        ageYears: member.ageYears ? parseInt(member.ageYears) : null,
        ageMonths: member.ageMonths ? parseInt(member.ageMonths) : null,
        birthDate: member.birthDate ? new Date(member.birthDate) : null,
        patientTypeId: member.patientTypeId ? parseInt(member.patientTypeId) : null,
        disabilityTypeId: member.disabilityTypeId ? parseInt(member.disabilityTypeId) : null,
      });
    }
  };

  // Save survey snapshot (Step 3)
  const saveSurveySnapshot = async () => {
    if (!surveyForm.householdId) {
      Swal.fire({ icon: "warning", title: "กรุณาบันทึกข้อมูลครัวเรือนก่อน", confirmButtonColor: "#1e3a8a" });
      return;
    }

    surveyForm.setLoading(true);
    createSurveyMutation.mutate({
      surveyYear: parseInt(surveyForm.householdData.surveyYear),
      surveyRound: parseInt(surveyForm.householdData.surveyRound),
      householdId: parseInt(surveyForm.householdId),
      surveyDate: new Date(),
    });
  };

  if (lookupData.loading && surveyForm.currentStep === 1) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] pb-8">
      <SurveyHeader />

      <main className="container mx-auto py-8 px-4">
        <SurveyStepNav
          currentStep={surveyForm.currentStep}
          onStepChange={surveyForm.setCurrentStep}
          householdId={surveyForm.householdId}
        />

        <div className="bg-white rounded-b-lg shadow p-6 md:p-10 min-h-[600px]">
          {/* Section 1: Household Info */}
          {surveyForm.currentStep === 1 && (
            <HouseholdInfoSection
              householdData={surveyForm.householdData}
              onUpdate={surveyForm.updateHouseholdData}
              amphoes={amphoes}
              tambons={tambons}
              onOpenAmphoeModal={handleOpenAmphoeModal}
              onOpenTambonModal={handleOpenTambonModal}
              onOpenVillageModal={handleOpenVillageModal}
            />
          )}

          {/* Section 2: Member Details */}
          {surveyForm.currentStep === 2 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <p className="text-yellow-800">ส่วนรายละเอียดสมาชิกกำลังปรับปรุง</p>
              <p className="text-sm text-yellow-600 mt-1">กรุณาใช้หน้าจัดการประชากรแทนชั่วคราว</p>
            </div>
          )}

          {/* Section 3: Summary */}
          {surveyForm.currentStep === 3 && (
            <SummarySection
              householdData={surveyForm.householdData}
              members={surveyForm.members}
              lookupData={lookupData}
            />
          )}

          {/* Navigation */}
          <FormNavigation
            currentStep={surveyForm.currentStep}
            onPrevStep={surveyForm.prevStep}
            onNextStep={surveyForm.nextStep}
            onSaveHousehold={saveHousehold}
            onSaveMembers={saveMembers}
            onSubmit={saveSurveySnapshot}
            loading={surveyForm.loading}
            householdId={surveyForm.householdId}
          />
        </div>

        {/* Selector Modals */}
        <AmphoeSelectorModal
          isOpen={amphoeModalOpen}
          onClose={() => setAmphoeModalOpen(false)}
          onSelect={handleSelectAmphoe}
          selectedId={
            surveyForm.householdData.amphoeId
              ? parseInt(surveyForm.householdData.amphoeId)
              : null
          }
          amphoes={amphoes || []}
        />

        <TambonSelectorModal
          isOpen={tambonModalOpen}
          onClose={() => setTambonModalOpen(false)}
          onSelect={handleSelectTambon}
          selectedId={
            surveyForm.householdData.tambonId
              ? parseInt(surveyForm.householdData.tambonId)
              : null
          }
          tambons={tambons || []}
        />

        <VillageSelectorModal
          isOpen={villageModalOpen}
          onClose={() => setVillageModalOpen(false)}
          onSelect={handleSelectVillage}
          selectedId={null} // Village uses name, not ID
          villages={villages || []}
          tambonId={surveyForm.householdData.tambonId}
        />
      </main>
    </div>
  );
};

export default SurveyForm;
