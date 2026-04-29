import { AttemptLesson, AttemptLessonModel } from '../models/attemptLesson.model';
import { ClientSession } from 'mongoose';

export const createAttemptLesson = async (
  attemptData: Partial<AttemptLesson>,
  session?: ClientSession
): Promise<AttemptLesson> => {
  const attempt = new AttemptLessonModel(attemptData);
  await attempt.save({ session });
  return attempt;
};

export const getAttemptLesson = async (
  userId: string,
  lessonId: string,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  return await AttemptLessonModel.findOne(
    { userId, lessonId },
    null,
    { session }
  );
};

export const updateAttemptLesson = async (
  userId: string,
  lessonId: string,
  updateData: Partial<AttemptLesson>,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  return await AttemptLessonModel.findOneAndUpdate(
    { userId, lessonId },
    updateData,
    { new: true, session }
  );
};

export const startLesson = async (
  userId: string,
  lessonId: string,
  courseId: string,
  session?: ClientSession
): Promise<AttemptLesson> => {
  let attempt = await AttemptLessonModel.findOne(
    { userId, lessonId },
    null,
    { session }
  );

  if (!attempt) {
    attempt = new AttemptLessonModel({
      userId,
      lessonId,
      courseId,
      status: 'IN_PROGRESS',
      progress: 0,
      timeSpent: 0,
    });
    await attempt.save({ session });
  } else if (attempt.status === 'NOT_STARTED') {
    attempt.status = 'IN_PROGRESS';
    await attempt.save({ session });
  }

  return attempt;
};

export const updateLessonProgress = async (
  userId: string,
  lessonId: string,
  progress: number,
  timeSpent: number,
  lastPosition?: number,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  const updateData: any = {
    progress: Math.min(100, Math.max(0, progress)),
    timeSpent,
  };

  if (lastPosition !== undefined) {
    updateData.lastPosition = lastPosition;
  }

  if (progress >= 100) {
    updateData.status = 'COMPLETED';
    updateData.completedAt = new Date();
  } else if (progress > 0) {
    updateData.status = 'IN_PROGRESS';
  }

  return await AttemptLessonModel.findOneAndUpdate(
    { userId, lessonId },
    updateData,
    { new: true, session }
  );
};

export const completeLesson = async (
  userId: string,
  lessonId: string,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  return await AttemptLessonModel.findOneAndUpdate(
    { userId, lessonId },
    {
      status: 'COMPLETED',
      progress: 100,
      completedAt: new Date(),
    },
    { new: true, session }
  );
};

export const getLessonAttemptsByUser = async (
  userId: string,
  courseId?: string,
  session?: ClientSession
): Promise<AttemptLesson[]> => {
  const filter: any = { userId };
  if (courseId) {
    filter.courseId = courseId;
  }

  return await AttemptLessonModel.find(filter, null, { session }).sort({ updatedAt: -1 });
};

export const getLessonAttemptsByCourse = async (
  courseId: string,
  session?: ClientSession
): Promise<AttemptLesson[]> => {
  return await AttemptLessonModel.find(
    { courseId },
    null,
    { session }
  ).sort({ updatedAt: -1 });
};

export const getCompletedLessonsByUser = async (
  userId: string,
  courseId?: string,
  session?: ClientSession
): Promise<AttemptLesson[]> => {
  const filter: any = { userId, status: 'COMPLETED' };
  if (courseId) {
    filter.courseId = courseId;
  }

  return await AttemptLessonModel.find(filter, null, { session }).sort({ completedAt: -1 });
};

export const bookmarkLesson = async (
  userId: string,
  lessonId: string,
  bookmarked: boolean,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  return await AttemptLessonModel.findOneAndUpdate(
    { userId, lessonId },
    { bookmarked },
    { new: true, session }
  );
};

export const addLessonNotes = async (
  userId: string,
  lessonId: string,
  notes: string,
  session?: ClientSession
): Promise<AttemptLesson | null> => {
  return await AttemptLessonModel.findOneAndUpdate(
    { userId, lessonId },
    { notes },
    { new: true, session }
  );
};
