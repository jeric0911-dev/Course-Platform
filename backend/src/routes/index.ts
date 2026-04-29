import express from 'express';
import authRoutes from './auth.routes';
import uploadRoutes from './upload.routes';
import largeUploadRoutes from './large-upload.routes';
import menuRoutes from './menu.routes';
import promotionRoutes from './promotion.routes';
import contentRoutes from './content.routes';
import courseRoutes from './course.routes';
import lessonRoutes from './lesson.routes';
import quizRoutes from './quiz.routes';
import attemptRoutes from './attempt.routes';
import lessonAttemptRoutes from './lesson-attempt.routes';
import { sendResponse } from '../utils/response.utils';

const router = express.Router();

router.get('/', (req, res) => sendResponse(res, 200, `API is running`));
router.use('/api/auth', authRoutes);
router.use('/api/upload', uploadRoutes);
router.use('/api/large-upload', largeUploadRoutes);
router.use('/api', menuRoutes);
router.use('/api', promotionRoutes);
router.use('/api', contentRoutes);
router.use('/api', courseRoutes);
router.use('/api', lessonRoutes);
router.use('/api', attemptRoutes);
router.use('/api', quizRoutes);
router.use('/api/lesson-attempts', lessonAttemptRoutes);
export default router;
