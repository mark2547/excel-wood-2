import React from 'react';

/**
 * Map legend component
 * Displays marker symbols and patient type color codes
 */
const MapLegend = () => {
    return (
        <div className="absolute bottom-4 right-4 z-1000 bg-white/95 backdrop-blur p-3 rounded-lg shadow-lg max-w-xs">
            <p className="text-xs font-semibold text-gray-700 mb-2">สัญลักษณ์</p>
            <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-600 rounded"></div>
                    <span className="text-gray-600">ครัวเรือน</span>
                </div>
                <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 mb-1">ประเภทผู้ป่วย:</p>
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="text-gray-600">เปราะบาง</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-gray-600">กึ่งเฉียบพลัน</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                            <span className="text-gray-600">ภาวะพึ่งพิง</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span className="text-gray-600">ผู้สูงอายุ</span>
                        </div>
                    </div>
                </div>
                <p className="text-xs text-gray-500 italic pt-2 border-t border-gray-200">
                    * คลิกที่ปักหมุดเพื่อดูข้อมูลเพิ่มเติม
                </p>
            </div>
        </div>
    );
};

export default MapLegend;
