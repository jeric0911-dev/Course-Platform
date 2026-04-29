import { Router } from 'express';
import verifyToken from '../middleware/auth.middleware';
import {
  startLessonController,
  updateProgressController,
  completeLessonController,
  getLessonAttemptController,
  getUserCourseProgressController,
  canStartLessonController
} from '../controllers/lesson-attempt.controller';

const router = Router();

// All routes require authentication
router.use(verifyToken);

// User routes
router.post('/start', startLessonController);
router.put('/progress', updateProgressController);
router.post('/complete', completeLessonController);
router.get('/lesson/:lessonId', getLessonAttemptController);
router.get('/course/:courseId/progress', getUserCourseProgressController);
router.get('/course/:courseId/lesson/:lessonId/availability', canStartLessonController);

export default router;
