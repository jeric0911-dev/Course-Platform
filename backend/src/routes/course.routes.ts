import express from 'express';
import { imageUpload } from '../services/multer.services';
import authMiddleware from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import { errorWrap } from '../utils/error.utils';
import { parseFormDataArrays } from '../middleware/parseFormData';
import {
  createCourseController,
  getAllCoursesController,
  getPublishedCoursesController,
  getCourseByIdController,
  updateCourseController,
  deleteCourseController,
  searchCoursesController,
  getCoursesByInstructorController,
  uploadCourseImageController,
  getUserEnrolledCoursesController,
} from '../controllers/course.controller';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Public routes (no admin required)
router.get('/courses/published', getPublishedCoursesController);
router.get('/courses/search', searchCoursesController);
router.get('/courses/:id', getCourseByIdController);
router.get('/instructors/:instructor/courses', getCoursesByInstructorController);

// User routes (authentication required, no admin required)
router.get('/courses/user/enrolled', getUserEnrolledCoursesController);

// Admin routes
router.post('/courses',
  errorWrap(verifyAdmin, 'Admin access required'),
  imageUpload.single('thumbnail'),
  parseFormDataArrays,
  createCourseController
);

router.get('/courses',
  errorWrap(verifyAdmin, 'Admin access required'),
  getAllCoursesController
);

router.put('/courses/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  imageUpload.single('thumbnail'),
  parseFormDataArrays,
  updateCourseController
);

router.delete('/courses/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  deleteCourseController
);

// Image upload route
router.post('/courses/upload-image',
  errorWrap(verifyAdmin, 'Admin access required'),
  imageUpload.single('image'),
  uploadCourseImageController
);

export default router;
