import express from 'express';
import multer from 'multer';
import { errorWrap } from '../utils/error.utils';
import verifyToken from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import {
  createLessonController,
  getAllLessonsController,
  getLessonsByCourseController,
  getPublishedLessonsController,
  getLessonByIdController,
  updateLessonController,
  deleteLessonController,
  searchLessonsController,
  reorderLessonsController,
  addMediaFileController,
  removeMediaFileController,
} from '../controllers/lesson.controller';

const router = express.Router();

// Configure multer for multiple file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB limit per file
  },
  fileFilter: (req, file, cb) => {
    // Allow video, audio, image, and document files
    const allowedTypes = [
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv',
      'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/aac',
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only video, audio, image, and document files are allowed.'));
    }
  },
});

// Public routes (no authentication required)
router.get('/lessons/published', errorWrap(getPublishedLessonsController, 'Could not get published lessons'));

// Protected routes (authentication required)
router.use(verifyToken);

// Get lessons by course (for both admin and users)
router.get('/courses/:courseId/lessons', errorWrap(getLessonsByCourseController, 'Could not get course lessons'));

// Get lesson by ID (accessible to all authenticated users)
router.get('/lessons/:id', errorWrap(getLessonByIdController, 'Could not get lesson'));

// Search lessons (accessible to all authenticated users)
router.get('/lessons/search', errorWrap(searchLessonsController, 'Could not search lessons'));

// Admin-only routes (require admin role)

// Get all lessons (admin only)
router.get('/lessons',
  errorWrap(verifyAdmin, 'Admin access required'),
  errorWrap(getAllLessonsController, 'Could not get lessons')
);

// Create lesson (admin only)
router.post('/lessons',
  errorWrap(verifyAdmin, 'Admin access required'),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'mediaFiles', maxCount: 10 }
  ]),
  errorWrap(createLessonController, 'Could not create lesson')
);

// Update lesson (admin only)
router.put('/lessons/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'mediaFiles', maxCount: 10 }
  ]),
  errorWrap(updateLessonController, 'Could not update lesson')
);

// Delete lesson (admin only)
router.delete('/lessons/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  errorWrap(deleteLessonController, 'Could not delete lesson')
);

// Reorder lessons (admin only)
router.put('/courses/:courseId/lessons/reorder',
  errorWrap(verifyAdmin, 'Admin access required'),
  errorWrap(reorderLessonsController, 'Could not reorder lessons')
);

// Add media file to lesson (admin only)
router.post('/lessons/:lessonId/media',
  errorWrap(verifyAdmin, 'Admin access required'),
  upload.single('mediaFile'),
  errorWrap(addMediaFileController, 'Could not add media file')
);

// Remove media file from lesson (admin only)
router.delete('/lessons/:lessonId/media/:mediaFileId',
  errorWrap(verifyAdmin, 'Admin access required'),
  errorWrap(removeMediaFileController, 'Could not remove media file')
);

export default router;