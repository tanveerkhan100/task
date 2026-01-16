import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = 'uploads'; 

// create folder if it doesnt exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    // keep the extension safe by using extname
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`); 
  },
});

export const uploadImage = multer({ 
    storage,
    limits: { fileSize: 1024 * 1024 * 5 } //5 mb limit to avoid big file size
});