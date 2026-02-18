import multer from 'multer';
import path from 'path';
import fs from 'fs';

// สร้างโฟลเดอร์ Temp ถ้ายังไม่มี
const tempDir = path.join(process.cwd(), 'public/uploads/temp');
if (!fs.existsSync(tempDir)){
    fs.mkdirSync(tempDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, tempDir);
  },
  filename: function (req, file, cb) {
    // Timestamp + Random Number
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // รองรับ .xlsx และ .xls
  if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
    file.mimetype === 'application/vnd.ms-excel'
  ) {
    cb(null, true);
  } else {
    cb(new Error('รองรับเฉพาะไฟล์ Excel (.xlsx, .xls) เท่านั้น!'), false);
  }
};

const excelUpload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

export default excelUpload;
