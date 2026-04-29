import express from 'express';
import multer from 'multer';
import { errorWrap } from '../utils/error.utils';
import verifyToken from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import {
  startLargeUploadController,
  uploadLargeFileController,
  resumeUploadController,
  getUploadProgressController,
  cancelUploadController,
} from '../controllers/large-upload.controller';

const router = express.Router();

// Configure multer for large file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB limit per file
  },
  fileFilter: (req, file, cb) => {
    // Allow video, audio, and large document files
    const allowedTypes = [
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/mkv',
      'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/aac', 'audio/flac',
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only video, audio, and document files are allowed for large uploads.'));
    }
  },
});

// All routes require authentication
router.use(verifyToken);

// Start resumable upload session
router.post(
  '/start',
  errorWrap(verifyAdmin, 'Admin access required for large uploads'),
  upload.single('file'),
  errorWrap(startLargeUploadController, 'Could not start upload session')
);

// Upload large file with progress tracking
router.post(
  '/upload',
  errorWrap(verifyAdmin, 'Admin access required for large uploads'),
  upload.single('file'),
  errorWrap(uploadLargeFileController, 'Could not upload large file')
);

// Resume interrupted upload
router.post(
  '/resume/:uploadId',
  errorWrap(verifyAdmin, 'Admin access required for large uploads'),
  upload.single('file'),
  errorWrap(resumeUploadController, 'Could not resume upload')
);

// Get upload progress
router.get(
  '/progress/:uploadId',
  errorWrap(verifyAdmin, 'Admin access required for large uploads'),
  errorWrap(getUploadProgressController, 'Could not get upload progress')
);

// Cancel upload
router.delete(
  '/cancel/:uploadId',
  errorWrap(verifyAdmin, 'Admin access required for large uploads'),
  errorWrap(cancelUploadController, 'Could not cancel upload')
);

export default router;
