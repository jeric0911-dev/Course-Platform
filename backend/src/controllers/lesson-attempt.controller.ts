import { Request, Response } from 'express';
import { RequestError } from '../utils/error.utils';
import { sendResponse } from '../utils/response.utils';
import {
  startLesson,
  updateLessonProgress,
  completeLesson,
  getLessonAttempt,
  getUserCourseProgress,
  canStartLesson
} from '../services/lesson-attempt.services';

export const startLessonController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { courseId, lessonId } = req.body;

    if (!courseId || !lessonId) {
      throw new RequestError('Course ID and Lesson ID are required', 400);
    }

    console.log('🔍 startLessonController - UserId:', userId);
    console.log('🔍 startLessonController - CourseId:', courseId);
    console.log('🔍 startLessonController - LessonId:', lessonId);

    const attempt = await startLesson({
      userId,
      courseId,
      lessonId
    });

    console.log('🔍 startLessonController - Attempt created/updated:', attempt.id);

    return sendResponse(res, 200, 'Lesson started successfully', attempt);
  } catch (error: any) {
    console.error('Error in startLessonController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};

export const updateProgressController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { lessonId, progress } = req.body;

    if (!lessonId || progress === undefined) {
      throw new RequestError('Lesson ID and progress are required', 400);
    }

    console.log('🔍 updateProgressController - UserId:', userId);
    console.log('🔍 updateProgressController - LessonId:', lessonId);
    console.log('🔍 updateProgressController - Progress:', progress);

    const attempt = await updateLessonProgress({
      userId,
      lessonId,
      progress
    });

    console.log('🔍 updateProgressController - Progress updated:', attempt.progress);

    return sendResponse(res, 200, 'Progress updated successfully', attempt);
  } catch (error: any) {
    console.error('Error in updateProgressController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};

export const completeLessonController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { lessonId } = req.body;

    if (!lessonId) {
      throw new RequestError('Lesson ID is required', 400);
    }

    console.log('🔍 completeLessonController - UserId:', userId);
    console.log('🔍 completeLessonController - LessonId:', lessonId);

    const attempt = await completeLesson({
      userId,
      lessonId
    });

    console.log('🔍 completeLessonController - Lesson completed:', attempt.id);

    return sendResponse(res, 200, 'Lesson completed successfully', attempt);
  } catch (error: any) {
    console.error('Error in completeLessonController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};

export const getLessonAttemptController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { lessonId } = req.params;

    if (!lessonId) {
      throw new RequestError('Lesson ID is required', 400);
    }

    console.log('🔍 getLessonAttemptController - UserId:', userId);
    console.log('🔍 getLessonAttemptController - LessonId:', lessonId);

    const attempt = await getLessonAttempt(userId, lessonId);

    if (!attempt) {
      return sendResponse(res, 404, 'Lesson attempt not found');
    }

    console.log('🔍 getLessonAttemptController - Attempt found:', attempt.id);

    return sendResponse(res, 200, 'Lesson attempt retrieved successfully', attempt);
  } catch (error: any) {
    console.error('Error in getLessonAttemptController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};

export const getUserCourseProgressController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { courseId } = req.params;

    if (!courseId) {
      throw new RequestError('Course ID is required', 400);
    }

    console.log('🔍 getUserCourseProgressController - UserId:', userId);
    console.log('🔍 getUserCourseProgressController - CourseId:', courseId);

    const attempts = await getUserCourseProgress(userId, courseId);

    console.log('🔍 getUserCourseProgressController - Attempts found:', attempts.length);

    return sendResponse(res, 200, 'Course progress retrieved successfully', attempts);
  } catch (error: any) {
    console.error('Error in getUserCourseProgressController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};

export const canStartLessonController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    const { courseId, lessonId } = req.params;

    if (!courseId || !lessonId) {
      throw new RequestError('Course ID and Lesson ID are required', 400);
    }

    console.log('🔍 canStartLessonController - UserId:', userId);
    console.log('🔍 canStartLessonController - CourseId:', courseId);
    console.log('🔍 canStartLessonController - LessonId:', lessonId);

    const result = await canStartLesson(userId, courseId, lessonId);

    console.log('🔍 canStartLessonController - Can start:', result.canStart);

    return sendResponse(res, 200, 'Lesson availability checked successfully', result);
  } catch (error: any) {
    console.error('Error in canStartLessonController:', error);
    return sendResponse(res, error.statusCode || 500, error.message || 'Internal server error');
  }
};
