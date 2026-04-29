import { Course, CourseModel } from '../models/course.model';
import { Lesson, LessonModel } from '../models/lesson.model';
import { LessonAttempt, LessonAttemptModel } from '../models/lesson-attempt.model';
import { ClientSession } from 'mongoose';

export const createCourse = async (
  courseData: Partial<Course>,
  session?: ClientSession
): Promise<Course> => {
  try {
    console.log('Creating course with data:', JSON.stringify(courseData, null, 2));

    // Validate required fields
    if (!courseData.title) {
      throw new Error('Title is required');
    }
    if (!courseData.description) {
      throw new Error('Description is required');
    }
    if (!courseData.instructor) {
      throw new Error('Instructor is required');
    }
    if (!courseData.category) {
      throw new Error('Category is required');
    }
    if (!courseData.level) {
      throw new Error('Level is required');
    }
    if (!courseData.duration) {
      throw new Error('Duration is required');
    }

    const course = new CourseModel(courseData);
    console.log('Course model created, saving to database...');

    await course.save({ session });
    console.log('Course saved successfully with ID:', course.id);
    console.log('Course thumbnail URL:', course.thumbnail);

    return course;
  } catch (error) {
    console.error('Error in createCourse service:', error);
    throw error;
  }
};

export const getAllCourses = async (
  filter: any = {},
  session?: ClientSession
): Promise<Course[]> => {
  return await CourseModel.find(filter, null, { session }).sort({ createdAt: 1 });
};

export const getCourseById = async (
  id: string,
  session?: ClientSession
): Promise<Course | null> => {
  return await CourseModel.findOne({ id }, null, { session });
};

export const updateCourse = async (
  id: string,
  updateData: Partial<Course>,
  session?: ClientSession
): Promise<Course | null> => {
  return await CourseModel.findOneAndUpdate(
    { id },
    updateData,
    { new: true, session }
  );
};

export const deleteCourse = async (
  id: string,
  session?: ClientSession
): Promise<boolean> => {
  const result = await CourseModel.findOneAndDelete({ id }, { session });
  return !!result;
};

export const searchCourses = async (
  searchTerm: string,
  filters: {
    category?: string;
    level?: string;
    isPublished?: boolean;
  } = {},
  session?: ClientSession
): Promise<Course[]> => {
  const query: any = {};

  if (searchTerm) {
    query.$text = { $search: searchTerm };
  }

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.level) {
    query.level = filters.level;
  }

  if (filters.isPublished !== undefined) {
    query.isPublished = filters.isPublished;
  }

  return await CourseModel.find(query, null, { session }).sort({ createdAt: 1 });
};

export const getCoursesByInstructor = async (
  instructor: string,
  session?: ClientSession
): Promise<Course[]> => {
  return await CourseModel.find({ instructor }, null, { session }).sort({ createdAt: 1 });
};

export const getPublishedCourses = async (
  session?: ClientSession
): Promise<Course[]> => {
  return await CourseModel.find(
    { isPublished: true, isActive: true },
    null,
    { session }
  ).sort({ createdAt: 1 });
};

export const getUserEnrolledCourses = async (
  userId: string,
  session?: ClientSession
): Promise<any[]> => {
  try {
    // Get all published and active courses
    console.log('🔍 getUserEnrolledCourses - UserId:', userId);
    const courses = await CourseModel.find(
      { isPublished: true, isActive: true },
      null,
      { session }
    ).sort({ createdAt: 1 });

    // Also check all courses to see the difference
    const allCourses = await CourseModel.find({}, null, { session }).sort({ createdAt: 1 });
    console.log('🔍 getUserEnrolledCourses - Total courses in database:', allCourses.length);
    console.log('🔍 getUserEnrolledCourses - All course statuses:', allCourses.map(c => ({ title: c.title, isPublished: c.isPublished, isActive: c.isActive })));

    console.log('🔍 getUserEnrolledCourses - Found published courses:', courses.length);
    console.log('🔍 getUserEnrolledCourses - Course titles:', courses.map(c => c.title));
    console.log('🔍 getUserEnrolledCourses - Course published status:', courses.map(c => ({ title: c.title, isPublished: c.isPublished, isActive: c.isActive })));

    // Get user's lesson attempts to calculate progress
    const userAttempts = await LessonAttemptModel.find(
      { userId },
      null,
      { session }
    );

    console.log('🔍 getUserEnrolledCourses - User attempts found:', userAttempts.length);
    console.log('🔍 getUserEnrolledCourses - Attempt details:', userAttempts.map(a => ({
      courseId: a.courseId,
      lessonId: a.lessonId,
      status: a.status,
      progress: a.progress
    })));

    // Group attempts by courseId
    const attemptsByCourse = userAttempts.reduce((acc, attempt) => {
      if (!acc[attempt.courseId]) {
        acc[attempt.courseId] = [];
      }
      acc[attempt.courseId].push(attempt);
      return acc;
    }, {} as Record<string, LessonAttempt[]>);

    // Get lessons for each course to calculate total lessons
    const coursesWithProgress = await Promise.all(
      courses.map(async (course) => {
        // Get published lessons for this course
        const lessons = await LessonModel.find(
          { courseId: course.id, isPublished: true, isActive: true },
          null,
          { session }
        ).sort({ order: 1 });

        const courseAttempts = attemptsByCourse[course.id] || [];
        const completedLessons = courseAttempts.filter(attempt => attempt.status === 'COMPLETED');

        // Calculate overall progress
        const totalLessons = lessons.length;
        const completedCount = completedLessons.length;
        const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        console.log(`🔍 getUserEnrolledCourses - Course ${course.title}:`);
        console.log(`  - Total lessons: ${totalLessons}`);
        console.log(`  - Course attempts: ${courseAttempts.length}`);
        console.log(`  - Completed lessons: ${completedCount}`);
        console.log(`  - Progress: ${progress}%`);

        // Calculate total duration from lessons
        const totalDuration = lessons.reduce((sum, lesson) => sum + lesson.duration, 0);
        const durationHours = Math.round(totalDuration / 60 * 10) / 10; // Convert minutes to hours

        // Get last accessed date
        const lastAttempt = courseAttempts.sort((a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )[0];
        const lastAccessed = lastAttempt ? formatLastAccessed(lastAttempt.updatedAt) : 'Never';

        // Determine status
        let status = 'Not Started';
        if (totalLessons === 0) {
          status = 'No Lessons';
        } else if (completedCount === totalLessons && totalLessons > 0) {
          status = 'Completed';
        } else if (completedCount > 0) {
          status = 'In Progress';
        }

        return {
          id: course.id,
          title: course.title,
          description: course.description,
          instructor: course.instructor,
          progress,
          totalLessons,
          completedLessons: completedCount,
          duration: `${durationHours} hours`,
          lastAccessed,
          status,
          thumbnail: course.thumbnail,
          category: course.category,
        };
      })
    );

    // Show all published courses, even if they have no lessons yet
    return coursesWithProgress;
  } catch (error) {
    console.error('Error in getUserEnrolledCourses:', error);
    throw error;
  }
};

const formatLastAccessed = (date: Date): string => {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return 'Today';
  } else if (diffInDays === 1) {
    return '1 day ago';
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  } else {
    const months = Math.floor(diffInDays / 30);
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }
};
