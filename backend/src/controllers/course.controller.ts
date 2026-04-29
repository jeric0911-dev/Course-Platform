import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import GCSService from '../services/gcs.service';
import {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  searchCourses,
  getCoursesByInstructor,
  getPublishedCourses,
  getUserEnrolledCourses,
} from '../services/course.services';

// Course Controllers
export const createCourseController = async (req: Request, res: Response) => {
  try {
    console.log('=== Course Creation Started ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('File uploaded:', req.file ? `${req.file.originalname} (${req.file.size} bytes)` : 'No file');

    const courseData = req.body;

    // Parse array fields from JSON strings
    if (courseData.tags && typeof courseData.tags === 'string') {
      try {
        courseData.tags = JSON.parse(courseData.tags);
      } catch (error) {
        console.error('Error parsing tags:', error);
        courseData.tags = [];
      }
    }
    if (courseData.prerequisites && typeof courseData.prerequisites === 'string') {
      try {
        courseData.prerequisites = JSON.parse(courseData.prerequisites);
      } catch (error) {
        console.error('Error parsing prerequisites:', error);
        courseData.prerequisites = [];
      }
    }
    if (courseData.learningObjectives && typeof courseData.learningObjectives === 'string') {
      try {
        courseData.learningObjectives = JSON.parse(courseData.learningObjectives);
      } catch (error) {
        console.error('Error parsing learningObjectives:', error);
        courseData.learningObjectives = [];
      }
    }

    // Validate required fields
    const requiredFields = ['title', 'description', 'instructor', 'category', 'level', 'duration'];
    const missingFields = requiredFields.filter(field => !courseData[field]);

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      throw new RequestError(`Missing required fields: ${missingFields.join(', ')}`, 400);
    }

    // If image is uploaded, upload to GCS first
    if (req.file) {
      console.log(`Uploading course thumbnail: ${req.file.originalname} (${req.file.size} bytes)`);
      try {
        const result = await GCSService.uploadFile(req.file, 'images');
        courseData.thumbnail = result.url;
        console.log(`Course thumbnail uploaded successfully: ${result.url}`);
      } catch (uploadError) {
        console.error('Failed to upload thumbnail:', uploadError);
        throw new RequestError(`Failed to upload thumbnail: ${uploadError}`, 500);
      }
    }

    console.log('Course data before creation:', JSON.stringify(courseData, null, 2));

    // Create course
    console.log('Creating course in database...');
    const course = await createCourse(courseData);
    console.log('Course created successfully:', course.id);
    console.log('Course thumbnail in response:', course.thumbnail);

    return sendResponse(res, 201, 'Course created successfully', course);
  } catch (error) {
    console.error('Course creation failed:', error);
    if (error instanceof RequestError) {
      throw error;
    }
    throw new RequestError(`Course creation failed: ${error}`, 500);
  }
};

export const getAllCoursesController = async (req: Request, res: Response) => {
  try {
    const { category, level, isPublished, instructor } = req.query;
    const filter: any = {};

    if (category) filter.category = category;
    if (level) filter.level = level;
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
    if (instructor) filter.instructor = instructor;

    const courses = await getAllCourses(filter);
    console.log('Retrieved courses:', courses.length);
    courses.forEach(course => {
      console.log(`Course: ${course.title}, Thumbnail: ${course.thumbnail}`);
    });
    return sendResponse(res, 200, 'Courses retrieved successfully', courses);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getPublishedCoursesController = async (req: Request, res: Response) => {
  try {
    const courses = await getPublishedCourses();
    return sendResponse(res, 200, 'Published courses retrieved successfully', courses);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getCourseByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const course = await getCourseById(id);

    if (!course) {
      throw new RequestError('Course not found', 404);
    }

    return sendResponse(res, 200, 'Course retrieved successfully', course);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateCourseController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Parse array fields from JSON strings
    if (updateData.tags && typeof updateData.tags === 'string') {
      try {
        updateData.tags = JSON.parse(updateData.tags);
      } catch (error) {
        console.error('Error parsing tags:', error);
        updateData.tags = [];
      }
    }
    if (updateData.prerequisites && typeof updateData.prerequisites === 'string') {
      try {
        updateData.prerequisites = JSON.parse(updateData.prerequisites);
      } catch (error) {
        console.error('Error parsing prerequisites:', error);
        updateData.prerequisites = [];
      }
    }
    if (updateData.learningObjectives && typeof updateData.learningObjectives === 'string') {
      try {
        updateData.learningObjectives = JSON.parse(updateData.learningObjectives);
      } catch (error) {
        console.error('Error parsing learningObjectives:', error);
        updateData.learningObjectives = [];
      }
    }

    // If new image is uploaded, upload to GCS first
    if (req.file) {
      console.log(`Uploading updated course thumbnail: ${req.file.originalname} (${req.file.size} bytes)`);
      const result = await GCSService.uploadFile(req.file, 'images');
      updateData.thumbnail = result.url;
      console.log(`Updated course thumbnail uploaded: ${result.url}`);
    }

    const course = await updateCourse(id, updateData);

    if (!course) {
      throw new RequestError('Course not found', 404);
    }

    return sendResponse(res, 200, 'Course updated successfully', course);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteCourseController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteCourse(id);

    if (!deleted) {
      throw new RequestError('Course not found', 404);
    }

    return sendResponse(res, 200, 'Course deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const searchCoursesController = async (req: Request, res: Response) => {
  try {
    const { q, category, level, isPublished } = req.query;
    const results = await searchCourses(q as string, {
      category: category as string,
      level: level as string,
      isPublished: isPublished === 'true',
    });
    return sendResponse(res, 200, 'Search completed successfully', results);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getCoursesByInstructorController = async (req: Request, res: Response) => {
  try {
    const { instructor } = req.params;
    const courses = await getCoursesByInstructor(instructor);
    return sendResponse(res, 200, 'Instructor courses retrieved successfully', courses);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const uploadCourseImageController = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      throw new RequestError('No image uploaded', 400);
    }

    console.log(`Uploading course image: ${req.file.originalname} (${req.file.size} bytes)`);
    const result = await GCSService.uploadFile(req.file, 'images');
    console.log(`Course image uploaded successfully: ${result.url}`);

    return sendResponse(res, 200, 'Course image uploaded to Google Cloud Storage successfully', {
      imageUrl: result.url
    });
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getUserEnrolledCoursesController = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      throw new RequestError('User ID not found in request', 400);
    }

    console.log('🔍 getUserEnrolledCoursesController - UserId:', userId);
    const enrolledCourses = await getUserEnrolledCourses(userId);
    console.log('🔍 getUserEnrolledCoursesController - Returning courses:', enrolledCourses.length);
    console.log('🔍 getUserEnrolledCoursesController - Course titles:', enrolledCourses.map(c => c.title));

    return sendResponse(res, 200, 'User enrolled courses retrieved successfully', enrolledCourses);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};
