import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import {
  startLesson,
  updateLessonProgress,
  completeLesson,
  getLessonAttemptsByUser,
  getCompletedLessonsByUser,
  bookmarkLesson,
  addLessonNotes,
} from '../services/attemptLesson.services';
import {
  startQuizAttempt,
  submitQuizAttempt,
  getQuizAttempt,
  getQuizAttemptsByUser,
  getBestQuizAttempt,
  getQuizStatistics,
  addQuizFeedback,
  getQuizResults,
} from '../services/attemptQuiz.services';
import { log } from 'console';

// Lesson Attempt Controllers
export const startLessonController = async (req: Request, res: Response) => {
  try {
    const { lessonId, courseId } = req.body;
    const userId = (req as any).userId; // From auth middleware

    const attempt = await startLesson(userId, lessonId, courseId);
    return sendResponse(res, 200, 'Lesson started successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateLessonProgressController = async (req: Request, res: Response) => {
  try {
    const { lessonId, progress, timeSpent, lastPosition } = req.body;
    const userId = (req as any).userId;

    const attempt = await updateLessonProgress(
      userId,
      lessonId,
      progress,
      timeSpent,
      lastPosition
    );

    if (!attempt) {
      throw new RequestError('Lesson attempt not found', 404);
    }

    return sendResponse(res, 200, 'Lesson progress updated successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const completeLessonController = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.body;
    const userId = (req as any).userId;

    const attempt = await completeLesson(userId, lessonId);

    if (!attempt) {
      throw new RequestError('Lesson attempt not found', 404);
    }

    return sendResponse(res, 200, 'Lesson completed successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getLessonAttemptsController = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.query;
    const userId = (req as any).userId;

    const attempts = await getLessonAttemptsByUser(userId, courseId as string);
    return sendResponse(res, 200, 'Lesson attempts retrieved successfully', attempts);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getCompletedLessonsController = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.query;
    const userId = (req as any).userId;

    const attempts = await getCompletedLessonsByUser(userId, courseId as string);
    return sendResponse(res, 200, 'Completed lessons retrieved successfully', attempts);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const bookmarkLessonController = async (req: Request, res: Response) => {
  try {
    const { lessonId, bookmarked } = req.body;
    const userId = (req as any).userId;

    const attempt = await bookmarkLesson(userId, lessonId, bookmarked);

    if (!attempt) {
      throw new RequestError('Lesson attempt not found', 404);
    }

    return sendResponse(res, 200, 'Lesson bookmark updated successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const addLessonNotesController = async (req: Request, res: Response) => {
  try {
    const { lessonId, notes } = req.body;
    const userId = (req as any).userId;

    const attempt = await addLessonNotes(userId, lessonId, notes);

    if (!attempt) {
      throw new RequestError('Lesson attempt not found', 404);
    }

    return sendResponse(res, 200, 'Lesson notes updated successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Quiz Attempt Controllers
export const startQuizAttemptController = async (req: Request, res: Response) => {
  try {
    const { quizId, lessonId, courseId } = req.body;
    const userId = (req as any).userId;

    const attempt = await startQuizAttempt(userId, quizId, lessonId, courseId);
    return sendResponse(res, 200, 'Quiz attempt started successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const submitQuizAttemptController = async (req: Request, res: Response) => {
  try {
    const { attemptId, answers, timeSpent } = req.body;

    console.log('🔍 submitQuizAttemptController - Attempt ID:', attemptId);
    console.log('🔍 submitQuizAttemptController - Answers received:', answers.length);
    console.log('🔍 submitQuizAttemptController - Time spent:', timeSpent);
    console.log('🔍 submitQuizAttemptController - Answer details:', answers.map((a: any) => ({
      questionId: a.questionId,
      answer: a.answer,
      isCorrect: a.isCorrect,
      points: a.points
    })));

    const attempt = await submitQuizAttempt(attemptId, answers, timeSpent);

    if (!attempt) {
      throw new RequestError('Quiz attempt not found', 404);
    }

    console.log('🔍 submitQuizAttemptController - Final attempt score:', attempt.score);
    console.log('🔍 submitQuizAttemptController - Final attempt percentage:', attempt.percentage);
    console.log('🔍 submitQuizAttemptController - Final attempt passed:', attempt.passed);

    return sendResponse(res, 200, 'Quiz submitted successfully', attempt);
  } catch (error) {
    console.error('🔍 submitQuizAttemptController - Error:', error);
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizAttemptController = async (req: Request, res: Response) => {
  try {
    const { attemptId } = req.params;

    const attempt = await getQuizAttempt(attemptId);

    if (!attempt) {
      throw new RequestError('Quiz attempt not found', 404);
    }

    return sendResponse(res, 200, 'Quiz attempt retrieved successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizAttemptsController = async (req: Request, res: Response) => {
  try {
    const { quizId, courseId } = req.query;
    const userId = (req as any).userId;

    console.log('🔍 getQuizAttemptsController - UserId:', userId);
    console.log('🔍 getQuizAttemptsController - QuizId:', quizId);
    console.log('🔍 getQuizAttemptsController - CourseId:', courseId);

    const attempts = await getQuizAttemptsByUser(userId, quizId as string, courseId as string);

    console.log('🔍 getQuizAttemptsController - Attempts found:', attempts.length);

    return sendResponse(res, 200, 'Quiz attempts retrieved successfully', attempts);
  } catch (error) {
    console.error('🔍 getQuizAttemptsController - Error:', error);
    throw new RequestError(`${error}`, 500);
  }
};

export const getBestQuizAttemptController = async (req: Request, res: Response) => {
  try {
    const { quizId } = req.params;
    const userId = (req as any).userId;

    const attempt = await getBestQuizAttempt(userId, quizId);
    return sendResponse(res, 200, 'Best quiz attempt retrieved successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizStatisticsController = async (req: Request, res: Response) => {
  try {
    const { quizId } = req.params;

    const statistics = await getQuizStatistics(quizId);
    return sendResponse(res, 200, 'Quiz statistics retrieved successfully', statistics);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const addQuizFeedbackController = async (req: Request, res: Response) => {
  try {
    const { attemptId } = req.params;
    const { feedback } = req.body;

    const attempt = await addQuizFeedback(attemptId, feedback);

    if (!attempt) {
      throw new RequestError('Quiz attempt not found', 404);
    }

    return sendResponse(res, 200, 'Quiz feedback added successfully', attempt);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizResultsController = async (req: Request, res: Response) => {
  try {
    const { attemptId } = req.params;

    const result = await getQuizResults(attemptId);

    if (!result) {
      throw new RequestError('Quiz attempt not found', 404);
    }

    return sendResponse(res, 200, 'Quiz results retrieved successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};
