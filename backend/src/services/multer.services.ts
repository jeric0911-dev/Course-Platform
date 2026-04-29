import multer from 'multer';
import { createMulterGCSMiddleware } from './multer-gcs-storage';

// Configure multer with memory storage for GCS upload
const imageUpload = createMulterGCSMiddleware({
  folder: 'images',
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 10, // Max 10 files
  },
});

const videoUpload = createMulterGCSMiddleware({
  folder: 'videos',
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|wmv|flv|webm|mkv/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  },
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB
    files: 5, // Max 5 files
  },
});

const documentUpload = createMulterGCSMiddleware({
  folder: 'documents',
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|txt|rtf/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only document files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10, // Max 10 files
  },
});

const generalUpload = createMulterGCSMiddleware({
  folder: 'uploads',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 10, // Max 10 files
  },
});

// Export different upload configurations
export default generalUpload;
export { imageUpload, videoUpload, documentUpload, generalUpload };
