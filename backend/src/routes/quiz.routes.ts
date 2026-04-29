import express from 'express';
import authMiddleware from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import { errorWrap } from '../utils/error.utils';
import {
  createQuizController,
  getAllQuizzesController,
  getQuizzesByLessonController,
  getQuizByIdController,
  updateQuizController,
  deleteQuizController,
  addQuestionToQuizController,
  updateQuestionInQuizController,
  removeQuestionFromQuizController,
  reorderQuestionsController,
} from '../controllers/quiz.controller';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Public routes (no admin required)
router.get('/quizzes/lesson/:lessonId', getQuizzesByLessonController);
router.get('/quizzes/:id', getQuizByIdController);

// Admin routes
router.post('/quizzes',
  errorWrap(verifyAdmin, 'Admin access required'),
  createQuizController
);

router.get('/quizzes',
  errorWrap(verifyAdmin, 'Admin access required'),
  getAllQuizzesController
);

router.put('/quizzes/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  updateQuizController
);

router.delete('/quizzes/:id',
  errorWrap(verifyAdmin, 'Admin access required'),
  deleteQuizController
);

// Question management routes
router.post('/quizzes/:quizId/questions',
  errorWrap(verifyAdmin, 'Admin access required'),
  addQuestionToQuizController
);

router.put('/quizzes/:quizId/questions/:questionId',
  errorWrap(verifyAdmin, 'Admin access required'),
  updateQuestionInQuizController
);

router.delete('/quizzes/:quizId/questions/:questionId',
  errorWrap(verifyAdmin, 'Admin access required'),
  removeQuestionFromQuizController
);

router.put('/quizzes/:quizId/reorder-questions',
  errorWrap(verifyAdmin, 'Admin access required'),
  reorderQuestionsController
);

export default router;
