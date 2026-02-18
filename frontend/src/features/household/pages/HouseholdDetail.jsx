// src/pages/HouseholdDetail.jsx
import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  ArrowLeft,
  Home,
  Users,
  MapPin,
  Phone,
  Calendar,
  User,
  Heart,
  Accessibility,
  Map,
  PlusIcon
} from 'lucide-react';

// Hooks
import { useHousehold, useAddMemberToHousehold } from '../hooks/use-households';
import { useSurveys } from '../hooks/use-surveys';

// Components
import MemberSearchModal from '../components/MemberSearchModal';

const HouseholdDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // State for Modal
  const [showSearchModal, setShowSearchModal] = useState(false);

  // API Hooks
  const { data: householdResponse, isLoading: householdLoading, error: householdError } = useHousehold(id);

  // Get all surveys (will filter client-side for household members)
  const { data: allSurveys = [], isLoading: surveysLoading } = useSurveys();

  // Filter surveys to only include this household's members
  const householdData = householdResponse?.data || householdResponse;
  const memberIds = householdData?.members?.map(m => m.id) || [];
  const surveys = allSurveys.filter(survey => memberIds.includes(survey.memberId));

  // Mutation Hook for adding member
  const addMemberMutation = useAddMemberToHousehold();

  const loading = householdLoading || surveysLoading;

  // --- LOGIC: Handle Member Selection ---
  const handleMemberSelect = async (member) => {
    // 1. Close Modal
    setShowSearchModal(false);

    // 2. Confirmation Dialog
    const result = await Swal.fire({
      title: 'ยืนยันการเพิ่มสมาชิก?',
      html: `คุณต้องการเพิ่ม <b>"${member.prefix?.name || ''}${member.firstName} ${member.lastName}"</b> <br/>เข้าครัวเรือนนี้ใช่หรือไม่?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1e3a8a',
      cancelButtonColor: '#d33',
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        try {
          // 3. Call API to update householdId
          await addMemberMutation.mutateAsync({
            memberId: member.id,
            householdId: id
          });
          return true;
        } catch (error) {
          Swal.showValidationMessage(`เกิดข้อผิดพลาด: ${error.message}`);
          return false;
        }
      }
    });

    // 4. Success Feedback
    if (result.isConfirmed) {
      await Swal.fire({
        title: 'สำเร็จ!',
        text: 'เพิ่มสมาชิกเรียบร้อยแล้ว',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  const handleMemberClick = (memberId) => {
    navigate(`/facility/staff/verify/${memberId}`);
  };

  // --- Data Processing (Memoized) ---
  const household = useMemo(() => {
    if (!householdResponse) return null;
    const householdData = householdResponse.data || householdResponse;
    const memberLatestSurveyMap = {};

    if (surveys && surveys.length > 0) {
      // With new schema: Survey has memberId directly (no memberAnswers)
      // Map each survey to its member
      surveys.forEach(survey => {
        if (survey.memberId) {
          // Get the latest survey for each member
          const existing = memberLatestSurveyMap[survey.memberId];
          if (!existing || new Date(survey.surveyDate) > new Date(existing.surveyDate)) {
            memberLatestSurveyMap[survey.memberId] = {
              patientType: survey.patientType,
              disabilityType: survey.disabilityType
            };
          }
        }
      });
    }

    const enhancedMembers = householdData.members ? householdData.members.map(member => ({
      ...member,
      latestSurvey: memberLatestSurveyMap[member.id] || null
    })) : [];

    return {
      ...householdData,
      members: enhancedMembers,
      stats: {
        totalMembers: enhancedMembers.length,
        patientCount: enhancedMembers.filter(m => m.latestSurvey?.patientType).length,
        disabilityCount: enhancedMembers.filter(m => m.latestSurvey?.disabilityType).length,
        elderlyCount: enhancedMembers.filter(m => (m.ageYears || 0) >= 60).length
      }
    };
  }, [householdResponse, surveys]);

  // --- Loading / Error States ---
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 font-['Sarabun']">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-[#1e3a8a]"></div>
          <p className="mt-4 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (householdError || !household) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 font-['Sarabun']">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <p className="text-gray-800 font-medium">ไม่พบข้อมูลครัวเรือน</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:opacity-90">
            กลับ
          </button>
        </div>
      </div>
    );
  }

  // --- Main Render (Original UI) ---
  return (
    <>
      <div className="min-h-screen bg-slate-50 pb-12 font-['Sarabun']">
        {/* Header */}
        <div className="bg-white border-b-4 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/facility/staff/households')}
                className="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 text-gray-600"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#1e3a8a] rounded-xl">
                  <Home size={28} className="text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    ครัวเรือน {household.householdCode || household.household_code}
                  </h1>
                  <div className="flex items-center gap-2 mt-1 text-gray-600">
                    <MapPin size={16} />
                    <p className="text-sm">
                      {household.village} {household.tambon?.name || household.tambon?.TambonThaiName} {household.amphoe?.name || household.amphoe?.AmpThaiName} {household.province?.name}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Card 1: Total */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-[#1e3a8a]">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#1e3a8a] rounded-lg text-white"><Users size={24} /></div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">สมาชิกทั้งหมด</p>
                  <p className="text-3xl font-bold text-gray-800">{household.stats.totalMembers}</p>
                  <p className="text-xs text-gray-500 mt-1">คน</p>
                </div>
              </div>
            </div>
            
            {/* Card 2: Patients */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-500 rounded-lg text-white"><Heart size={24} /></div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">ประเภทผู้ป่วย</p>
                  <p className="text-3xl font-bold text-gray-800">{household.stats.patientCount}</p>
                  <p className="text-xs text-gray-500 mt-1">คน</p>
                </div>
              </div>
            </div>

            {/* Card 3: Disabilities */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500 rounded-lg text-white"><Accessibility size={24} /></div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">ความพิการ</p>
                  <p className="text-3xl font-bold text-gray-800">{household.stats.disabilityCount}</p>
                  <p className="text-xs text-gray-500 mt-1">คน</p>
                </div>
              </div>
            </div>

            {/* Card 4: Elderly */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-500 rounded-lg text-white"><User size={24} /></div>
                <div>
                  <p className="text-sm text-gray-600 font-medium">ผู้สูงอายุ</p>
                  <p className="text-3xl font-bold text-gray-800">{household.stats.elderlyCount}</p>
                  <p className="text-xs text-gray-500 mt-1">60 ปีขึ้นไป</p>
                </div>
              </div>
            </div>
          </div>

          {/* Location Info */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-yellow-500">
              <MapPin size={24} className="text-[#1e3a8a]" />
              <h2 className="text-xl font-bold text-gray-800">ข้อมูลที่ตั้ง</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <MapPin size={20} className="text-[#1e3a8a] mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">ที่อยู่</p>
                  <p className="text-gray-800">{household.houseNo} หมู่ {household.moo} {household.village}</p>
                  <p className="text-gray-800">
                    ต.{household.tambon?.name} อ.{household.amphoe?.name} จ.{household.province?.name} {household.zipCode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <Map size={20} className="text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600 font-medium">พิกัดภูมิศาสตร์</p>
                  <p className="text-gray-800"><span className="font-medium">ละติจูด:</span> {household.lat?.toFixed(6) || '-'}</p>
                  <p className="text-gray-800"><span className="font-medium">ลองจิจูด:</span> {household.lng?.toFixed(6) || '-'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Members List */}
          <div className="bg-white rounded-xl shadow-md">
            <div className="p-6 border-b-2 border-yellow-500">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Users size={24} className="text-[#1e3a8a]" />
                  <h2 className="text-xl font-bold text-gray-800">สมาชิกในครัวเรือน</h2>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowSearchModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    <PlusIcon size={18} />
                    <span className="text-sm font-medium">เพิ่มสมาชิก</span>
                  </button>
                  <span className="px-3 py-2 bg-[#1e3a8a] text-white rounded-lg text-sm font-medium">
                    รวม {household.stats.totalMembers} คน
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              {household.members && household.members.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {household.members.map((member, index) => (
                    <div
                      key={member.id}
                      onClick={() => handleMemberClick(member.id)}
                      className="border-2 border-slate-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-[#1e3a8a]"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-[#1e3a8a] rounded-lg text-white"><User size={24} /></div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-800">
                              {member.prefix?.name} {member.firstName} {member.lastName}
                            </h3>
                            <p className="text-sm text-gray-600">สมาชิกคนที่ {index + 1}</p>
                          </div>
                        </div>
                        {household.headMemberId === member.id && (
                          <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-xs font-medium">
                            หัวหน้าครัวเรือน
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <User size={18} className="text-gray-600" />
                          <div>
                            <p className="text-xs text-gray-500">เลขบัตรประชาชน</p>
                            <p className="text-sm font-medium text-gray-800">{member.citizenId || '-'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar size={18} className="text-gray-600" />
                          <div>
                            <p className="text-xs text-gray-500">วันเกิด</p>
                            <p className="text-sm font-medium text-gray-800">
                              {member.birthDate ? new Date(member.birthDate).toLocaleDateString('th-TH') : '-'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Phone size={18} className="text-gray-600" />
                          <div>
                            <p className="text-xs text-gray-500">เบอร์โทรศัพท์</p>
                            <p className="text-sm font-medium text-gray-800">{member.phone || '-'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">ไม่มีข้อมูลสมาชิกในครัวเรือน</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Member Search Modal */}
      {showSearchModal && (
        <MemberSearchModal 
          isOpen={showSearchModal} 
          onClose={() => setShowSearchModal(false)}
          onSelectMember={handleMemberSelect}
        />
      )}
      
      {/* Import Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
      `}</style>
    </>
  );
};

export default HouseholdDetail;