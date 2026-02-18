import fs from 'fs';
import path from 'path';

// ลบไฟล์
export const deleteFile = (filePath) => {
  try {
    const fullPath = path.resolve(filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error(`Error deleting file: ${filePath}`, err);
  }
};

// ย้ายไฟล์
export const moveFile = (oldPath, newDir, fileName) => {
  try {
    if (!fs.existsSync(newDir)) {
      fs.mkdirSync(newDir, { recursive: true });
    }
    const newPath = path.join(newDir, fileName);
    fs.renameSync(oldPath, newPath);
    return newPath;
  } catch (err) {
    throw new Error(`Error moving file: ${err.message}`);
  }
};

// ลบโฟลเดอร์
export const removeFolder = (dirPath) => {
    try {
        if (fs.existsSync(dirPath)) {
            fs.rmSync(dirPath, { recursive: true, force: true });
        }
    } catch (err) {
        console.error(`Error removing folder: ${dirPath}`, err);
    }
}