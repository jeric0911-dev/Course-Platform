import { LessonAttempt, LessonAttemptModel } from '../models/lesson-attempt.model';
import { ClientSession } from 'mongoose';

export interface StartLessonRequest {
  userId: string;
  courseId: string;
  lessonId: string;
}

export interface UpdateProgressRequest {
  userId: string;
  lessonId: string;
  progress: number;
}

export interface CompleteLessonRequest {
  userId: string;
  lessonId: string;
}

export const startLesson = async (
  request: StartLessonRequest,
  session?: ClientSession
): Promise<LessonAttempt> => {
  try {
    console.log('🔍 startLesson - Starting lesson attempt:', request);
    console.log('🔍 startLesson - UserId:', request.userId);
    console.log('🔍 startLesson - CourseId:', request.courseId);
    console.log('🔍 startLesson - LessonId:', request.lessonId);

    // Check if attempt already exists
    const existingAttempt = await LessonAttemptModel.findOne({
      userId: request.userId,
      lessonId: request.lessonId
    }, null, { session });

    if (existingAttempt) {
      console.log('🔍 startLesson - Attempt already exists, updating last accessed');
      existingAttempt.lastAccessedAt = new Date();
      if (existingAttempt.status === 'NOT_STARTED') {
        existingAttempt.status = 'IN_PROGRESS';
        existingAttempt.startedAt = new Date();
      }
      await existingAttempt.save({ session });
      return existingAttempt;
    }

    // Create new attempt
    const attempt = new LessonAttemptModel({
      userId: request.userId,
      courseId: request.courseId,
      lessonId: request.lessonId,
      status: 'IN_PROGRESS',
      progress: 0,
      timeSpent: 0,
      startedAt: new Date(),
      lastAccessedAt: new Date()
    });

    await attempt.save({ session });
    console.log('🔍 startLesson - New attempt created:', attempt.id);

    return attempt;
  } catch (error) {
    console.error('Error in startLesson service:', error);
    throw error;
  }
};

export const updateLessonProgress = async (
  request: UpdateProgressRequest,
  session?: ClientSession
): Promise<LessonAttempt> => {
  try {
    console.log('🔍 updateLessonProgress - Updating progress:', request);

    const attempt = await LessonAttemptModel.findOneAndUpdate(
      {
        userId: request.userId,
        lessonId: request.lessonId
      },
      {
        progress: Math.min(100, Math.max(0, request.progress)),
        lastAccessedAt: new Date(),
        status: request.progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS'
      },
      {
        new: true,
        upsert: false,
        session
      }
    );

    if (!attempt) {
      throw new Error('Lesson attempt not found');
    }

    console.log('🔍 updateLessonProgress - Progress updated:', attempt.progress);

    return attempt;
  } catch (error) {
    console.error('Error in updateLessonProgress service:', error);
    throw error;
  }
};

export const completeLesson = async (
  request: CompleteLessonRequest,
  session?: ClientSession
): Promise<LessonAttempt> => {
  try {
    console.log('🔍 completeLesson - Completing lesson:', request);

    const attempt = await LessonAttemptModel.findOneAndUpdate(
      {
        userId: request.userId,
        lessonId: request.lessonId
      },
      {
        status: 'COMPLETED',
        progress: 100,
        completedAt: new Date(),
        lastAccessedAt: new Date()
      },
      {
        new: true,
        upsert: false,
        session
      }
    );

    if (!attempt) {
      throw new Error('Lesson attempt not found');
    }

    console.log('🔍 completeLesson - Lesson completed:', attempt.id);

    return attempt;
  } catch (error) {
    console.error('Error in completeLesson service:', error);
    throw error;
  }
};

export const getLessonAttempt = async (
  userId: string,
  lessonId: string,
  session?: ClientSession
): Promise<LessonAttempt | null> => {
  try {
    const attempt = await LessonAttemptModel.findOne({
      userId,
      lessonId
    }, null, { session });

    return attempt;
  } catch (error) {
    console.error('Error in getLessonAttempt service:', error);
    throw error;
  }
};

export const getUserCourseProgress = async (
  userId: string,
  courseId: string,
  session?: ClientSession
): Promise<LessonAttempt[]> => {
  try {
    console.log('🔍 getUserCourseProgress - UserId:', userId);
    console.log('🔍 getUserCourseProgress - CourseId:', courseId);

    const attempts = await LessonAttemptModel.find({
      userId,
      courseId
    }, null, { session }).sort({ lessonId: 1 });

    console.log('🔍 getUserCourseProgress - Found attempts:', attempts.length);
    console.log('🔍 getUserCourseProgress - Attempt details:', attempts.map(a => ({
      lessonId: a.lessonId,
      status: a.status,
      progress: a.progress
    })));

    return attempts;
  } catch (error) {
    console.error('Error in getUserCourseProgress service:', error);
    throw error;
  }
};

export const canStartLesson = async (
  userId: string,
  courseId: string,
  lessonId: string,
  session?: ClientSession
): Promise<{ canStart: boolean; reason?: string; previousLessonId?: string }> => {
  try {
    console.log('🔍 canStartLesson - Checking if user can start lesson:', { userId, courseId, lessonId });

    // Get all lesson attempts for this course
    const courseAttempts = await LessonAttemptModel.find({
      userId,
      courseId
    }, null, { session });

    console.log('🔍 canStartLesson - Course attempts found:', courseAttempts.length);

    // Check if this specific lesson is already completed
    const currentLessonAttempt = courseAttempts.find(attempt => attempt.lessonId === lessonId);
    if (currentLessonAttempt?.status === 'COMPLETED') {
      return { canStart: true }; // Can restart completed lessons
    }

    // For now, allow all lessons to be started
    // In the future, you can implement sequential lesson logic here
    // For example, require previous lesson to be completed

    return { canStart: true };
  } catch (error) {
    console.error('Error in canStartLesson service:', error);
    return { canStart: false, reason: 'Error checking lesson availability' };
  }
};
