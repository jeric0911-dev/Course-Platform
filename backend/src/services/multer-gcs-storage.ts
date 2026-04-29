import multer from 'multer';
import { GCSService } from './gcs.service';

interface MulterGCSOptions {
  folder?: string;
  fileFilter?: (req: any, file: Express.Multer.File, cb: any) => void;
  limits?: {
    fileSize?: number;
    files?: number;
  };
}

// Use memory storage to get file buffer, then upload to GCS
const memoryStorage = multer.memoryStorage();

// Create multer middleware that handles GCS upload
export const createMulterGCSMiddleware = (options: MulterGCSOptions = {}) => {
  const folder = options.folder || 'uploads';
  const fileFilter = options.fileFilter;
  const limits = options.limits;

  return multer({
    storage: memoryStorage,
    fileFilter: fileFilter,
    limits: limits,
  });
};

// Legacy storage engine (kept for compatibility but not used)
class MulterGCSStorage implements multer.StorageEngine {
  private folder: string;
  private fileFilter?: (req: any, file: Express.Multer.File, cb: any) => void;
  private limits?: {
    fileSize?: number;
    files?: number;
  };

  constructor(options: MulterGCSOptions = {}) {
    this.folder = options.folder || 'uploads';
    this.fileFilter = options.fileFilter;
    this.limits = options.limits;
  }

  _handleFile(req: any, file: Express.Multer.File, cb: (error?: any, info?: any) => void) {
    // This method is not used in the new approach
    cb(new Error('Legacy storage engine not supported'));
  }

  _removeFile(req: any, file: Express.Multer.File, cb: (error?: any) => void) {
    cb();
  }
}

export const createMulterGCSStorage = (options: MulterGCSOptions = {}) => {
  return new MulterGCSStorage(options);
};

// Pre-configured storage instances for different file types
export const imageStorage = createMulterGCSStorage({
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
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB
  },
});

export const videoStorage = createMulterGCSStorage({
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
  },
});

export const documentStorage = createMulterGCSStorage({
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
  },
});

export const generalStorage = createMulterGCSStorage({
  folder: 'uploads',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

export default MulterGCSStorage;
