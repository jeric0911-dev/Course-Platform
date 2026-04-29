import express from 'express';
import authMiddleware from '../middleware/auth.middleware';
import { errorWrap } from '../utils/error.utils';
import {
  // Lesson attempt controllers
  startLessonController,
  updateLessonProgressController,
  completeLessonController,
  getLessonAttemptsController,
  getCompletedLessonsController,
  bookmarkLessonController,
  addLessonNotesController,
  // Quiz attempt controllers
  startQuizAttemptController,
  submitQuizAttemptController,
  getQuizAttemptController,
  getQuizAttemptsController,
  getBestQuizAttemptController,
  getQuizStatisticsController,
  addQuizFeedbackController,
  getQuizResultsController,
} from '../controllers/attempt.controller';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Lesson attempt routes
router.post('/lessons/start', startLessonController);
router.put('/lessons/progress', updateLessonProgressController);
router.put('/lessons/complete', completeLessonController);
router.get('/lessons/attempts', getLessonAttemptsController);
router.get('/lessons/completed', getCompletedLessonsController);
router.put('/lessons/bookmark', bookmarkLessonController);
router.put('/lessons/notes', addLessonNotesController);

// Quiz attempt routes
router.post('/quizzes/start', startQuizAttemptController);
router.put('/quizzes/submit', submitQuizAttemptController);
router.get('/quizzes/attempts/:attemptId', getQuizAttemptController);
router.get('/quizzes/attempts/:attemptId/results', getQuizResultsController);
router.get('/quizzes/attempts', getQuizAttemptsController);
router.get('/quizzes/:quizId/best-attempt', getBestQuizAttemptController);
router.get('/quizzes/:quizId/statistics', getQuizStatisticsController);
router.put('/quizzes/attempts/:attemptId/feedback', addQuizFeedbackController);

export default router;
