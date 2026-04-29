import { Lesson, LessonModel, MediaFile } from '../models/lesson.model';
import { ClientSession } from 'mongoose';

export const createLesson = async (
  lessonData: Partial<Lesson>,
  session?: ClientSession
): Promise<Lesson> => {
  try {
    console.log('Creating lesson with data:', JSON.stringify(lessonData, null, 2));

    // Validate required fields
    if (!lessonData.title) {
      throw new Error('Title is required');
    }
    if (!lessonData.description) {
      throw new Error('Description is required');
    }
    if (!lessonData.content) {
      throw new Error('Content is required');
    }
    if (!lessonData.courseId) {
      throw new Error('Course ID is required');
    }
    if (!lessonData.duration) {
      throw new Error('Duration is required');
    }
    if (!lessonData.order) {
      throw new Error('Order is required');
    }

    // Calculate total duration from media files if provided
    if (lessonData.mediaFiles && lessonData.mediaFiles.length > 0) {
      const totalDurationSeconds = lessonData.mediaFiles.reduce((total, file) => {
        return total + (file.duration || 0);
      }, 0);
      lessonData.duration = Math.ceil(totalDurationSeconds / 60); // Convert to minutes
    }

    const lesson = new LessonModel(lessonData);
    console.log('🔍 Lesson model created with mediaFiles:', lesson.mediaFiles?.length || 0);
    console.log('🔍 Lesson model mediaFiles:', JSON.stringify(lesson.mediaFiles, null, 2));
    console.log('Lesson model created, saving to database...');

    await lesson.save({ session });
    console.log('🔍 Lesson saved successfully with ID:', lesson.id);
    console.log('🔍 Saved lesson mediaFiles:', lesson.mediaFiles?.length || 0);

    return lesson;
  } catch (error) {
    console.error('Error in createLesson service:', error);
    throw error;
  }
};

export const getAllLessons = async (
  filter: any = {},
  session?: ClientSession
): Promise<Lesson[]> => {
  return await LessonModel.find(filter, null, { session }).sort({ courseId: 1, order: 1 });
};

export const getLessonsByCourse = async (
  courseId: string,
  session?: ClientSession
): Promise<Lesson[]> => {
  return await LessonModel.find({ courseId }, null, { session }).sort({ order: 1 });
};

export const getLessonById = async (
  id: string,
  session?: ClientSession
): Promise<Lesson | null> => {
  return await LessonModel.findOne({ id }, null, { session });
};

export const updateLesson = async (
  id: string,
  updateData: Partial<Lesson>,
  session?: ClientSession
): Promise<Lesson | null> => {
  console.log('🔍 ========== SERVICE UPDATE DEBUG ==========');
  console.log('🔍 Updating lesson ID:', id);
  console.log('🔍 Duration provided:', updateData.duration);
  console.log('🔍 Media files being saved:', updateData.mediaFiles?.length || 0);
  console.log('🔍 Media files details:', updateData.mediaFiles?.map(f => f.title) || []);
  console.log('🔍 ==========================================');

  // Recalculate duration if media files are updated AND duration is not explicitly provided
  if (updateData.mediaFiles && updateData.mediaFiles.length > 0 && updateData.duration === undefined) {
    const totalDurationSeconds = updateData.mediaFiles.reduce((total, file) => {
      return total + (file.duration || 0);
    }, 0);
    updateData.duration = Math.ceil(totalDurationSeconds / 60);
    console.log('🔍 Duration recalculated from media files:', updateData.duration);
  } else {
    console.log('🔍 Using provided duration:', updateData.duration);
  }

  const result = await LessonModel.findOneAndUpdate(
    { id },
    updateData,
    { new: true, session }
  );

  console.log('🔍 ========== SERVICE UPDATE RESULT ==========');
  console.log('🔍 Updated lesson found:', !!result);
  if (result) {
    console.log('🔍 Final media files count:', result.mediaFiles?.length || 0);
    console.log('🔍 Final media files:', result.mediaFiles?.map(f => f.title) || []);
  }
  console.log('🔍 ==========================================');

  return result;
};

export const deleteLesson = async (
  id: string,
  session?: ClientSession
): Promise<boolean> => {
  const result = await LessonModel.findOneAndDelete({ id }, { session });
  return !!result;
};

export const searchLessons = async (
  searchTerm: string,
  filters: {
    courseId?: string;
    isPublished?: boolean;
  },
  session?: ClientSession
): Promise<Lesson[]> => {
  const query: any = {
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { content: { $regex: searchTerm, $options: 'i' } },
    ],
  };

  if (filters.courseId) {
    query.courseId = filters.courseId;
  }
  if (filters.isPublished !== undefined) {
    query.isPublished = filters.isPublished;
  }

  return await LessonModel.find(query, null, { session }).sort({ courseId: 1, order: 1 });
};

export const getPublishedLessons = async (
  courseId?: string,
  session?: ClientSession
): Promise<Lesson[]> => {
  const filter: any = { isPublished: true, isActive: true };
  if (courseId) {
    filter.courseId = courseId;
  }

  console.log('🔍 getPublishedLessons - Filter:', filter);

  // Also check all lessons for this course to see the difference
  if (courseId) {
    const allLessons = await LessonModel.find({ courseId }, null, { session }).sort({ order: 1 });
    console.log('🔍 getPublishedLessons - Total lessons for course:', allLessons.length);
    console.log('🔍 getPublishedLessons - All lesson statuses:', allLessons.map(l => ({
      title: l.title,
      isPublished: l.isPublished,
      isActive: l.isActive,
      order: l.order
    })));
  }

  const lessons = await LessonModel.find(filter, null, { session }).sort({ courseId: 1, order: 1 });
  console.log('🔍 getPublishedLessons - Found published lessons:', lessons.length);
  console.log('🔍 getPublishedLessons - Published lesson titles:', lessons.map(l => l.title));

  return lessons;
};

export const reorderLessons = async (
  courseId: string,
  lessonOrders: { lessonId: string; order: number }[],
  session?: ClientSession
): Promise<void> => {
  const bulkOps = lessonOrders.map(({ lessonId, order }) => ({
    updateOne: {
      filter: { id: lessonId, courseId },
      update: { order },
    },
  }));

  await LessonModel.bulkWrite(bulkOps, { session });
};

export const addMediaFileToLesson = async (
  lessonId: string,
  mediaFile: MediaFile,
  session?: ClientSession
): Promise<Lesson | null> => {
  const lesson = await LessonModel.findOne({ id: lessonId }, null, { session });
  if (!lesson) {
    return null;
  }

  lesson.mediaFiles.push(mediaFile);

  // Recalculate duration
  const totalDurationSeconds = lesson.mediaFiles.reduce((total, file) => {
    return total + (file.duration || 0);
  }, 0);
  lesson.duration = Math.ceil(totalDurationSeconds / 60);

  await lesson.save({ session });
  return lesson;
};

export const removeMediaFileFromLesson = async (
  lessonId: string,
  mediaFileId: string,
  session?: ClientSession
): Promise<Lesson | null> => {
  const lesson = await LessonModel.findOne({ id: lessonId }, null, { session });
  if (!lesson) {
    return null;
  }

  lesson.mediaFiles = lesson.mediaFiles.filter(file => file.id !== mediaFileId);

  // Recalculate duration
  const totalDurationSeconds = lesson.mediaFiles.reduce((total, file) => {
    return total + (file.duration || 0);
  }, 0);
  lesson.duration = Math.ceil(totalDurationSeconds / 60);

  await lesson.save({ session });
  return lesson;
};