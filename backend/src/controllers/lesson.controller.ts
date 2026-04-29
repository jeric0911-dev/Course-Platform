import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import GCSService from '../services/gcs.service';
import {
  createLesson,
  getAllLessons,
  getLessonsByCourse,
  getLessonById,
  updateLesson,
  deleteLesson,
  searchLessons,
  getPublishedLessons,
  reorderLessons,
  addMediaFileToLesson,
  removeMediaFileFromLesson,
} from '../services/lesson.services';
import { MediaFile } from '../models/lesson.model';

// Lesson Controllers
export const createLessonController = async (req: Request, res: Response) => {
  try {
    console.log('=== Lesson Creation Started ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Files uploaded:', req.files ? `${req.files.length} files` : 'No files');

    const lessonData = req.body;

    // Parse array fields from JSON strings
    if (lessonData.objectives && typeof lessonData.objectives === 'string') {
      try {
        lessonData.objectives = JSON.parse(lessonData.objectives);
      } catch (error) {
        console.error('Error parsing objectives:', error);
        lessonData.objectives = [];
      }
    }
    if (lessonData.resources && typeof lessonData.resources === 'string') {
      try {
        lessonData.resources = JSON.parse(lessonData.resources);
      } catch (error) {
        console.error('Error parsing resources:', error);
        lessonData.resources = [];
      }
    }
    if (lessonData.preUploadedMediaFiles && typeof lessonData.preUploadedMediaFiles === 'string') {
      try {
        console.log('🔍 Raw pre-uploaded media files string:', lessonData.preUploadedMediaFiles);
        lessonData.preUploadedMediaFiles = JSON.parse(lessonData.preUploadedMediaFiles);
        console.log('🔍 Parsed pre-uploaded media files:', lessonData.preUploadedMediaFiles);
      } catch (error) {
        console.error('Error parsing pre-uploaded media files:', error);
        lessonData.preUploadedMediaFiles = [];
      }
    }

    // Validate required fields
    const requiredFields = ['title', 'description', 'content', 'courseId', 'duration', 'order'];
    const missingFields = requiredFields.filter(field => !lessonData[field]);

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      throw new RequestError(`Missing required fields: ${missingFields.join(', ')}`, 400);
    }

    // Handle thumbnail upload first
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    if (files && files['thumbnail'] && files['thumbnail'][0]) {
      const thumbnailFile = files['thumbnail'][0];
      console.log(`Uploading lesson thumbnail: ${thumbnailFile.originalname} (${thumbnailFile.size} bytes)`);
      try {
        const result = await GCSService.uploadFile(thumbnailFile, 'lessons');
        lessonData.thumbnail = result.url;
        console.log(`Lesson thumbnail uploaded successfully: ${result.url}`);
      } catch (uploadError) {
        console.error('Failed to upload thumbnail:', uploadError);
        throw new RequestError(`Failed to upload thumbnail: ${uploadError}`, 500);
      }
    }

    // Handle media files upload
    const mediaFiles: MediaFile[] = [];
    if (files && files['mediaFiles'] && Array.isArray(files['mediaFiles'])) {
      console.log(`Processing ${files['mediaFiles'].length} media files...`);

      for (let i = 0; i < files['mediaFiles'].length; i++) {
        const file = files['mediaFiles'][i];
        try {
          console.log(`Uploading media file ${i + 1}: ${file.originalname} (${file.size} bytes)`);
          const result = await GCSService.uploadFile(file, 'lessons');

          // Determine file type based on mimetype
          let fileType: 'VIDEO' | 'AUDIO' | 'IMAGE' | 'PDF' | 'DOCUMENT' = 'DOCUMENT';
          if (file.mimetype.startsWith('video/')) {
            fileType = 'VIDEO';
          } else if (file.mimetype.startsWith('audio/')) {
            fileType = 'AUDIO';
          } else if (file.mimetype.startsWith('image/')) {
            fileType = 'IMAGE';
          } else if (file.mimetype === 'application/pdf') {
            fileType = 'PDF';
          }

          const mediaFile: MediaFile = {
            id: `media_${Date.now()}_${i}`,
            title: file.originalname,
            url: result.url,
            type: fileType,
            size: file.size,
            order: i,
          };

          mediaFiles.push(mediaFile);
          console.log(`Media file ${i + 1} uploaded successfully: ${result.url}`);
        } catch (uploadError) {
          console.error(`Failed to upload media file ${i + 1}:`, uploadError);
          throw new RequestError(`Failed to upload media file ${file.originalname}: ${uploadError}`, 500);
        }
      }
    }

    // Combine uploaded media files with pre-uploaded ones
    const allMediaFiles = [...mediaFiles];
    console.log('🔍 Regular media files:', mediaFiles.length);
    console.log('🔍 Pre-uploaded media files:', lessonData.preUploadedMediaFiles);

    if (lessonData.preUploadedMediaFiles && Array.isArray(lessonData.preUploadedMediaFiles)) {
      console.log('🔍 Adding pre-uploaded media files:', lessonData.preUploadedMediaFiles.length);
      allMediaFiles.push(...lessonData.preUploadedMediaFiles);
    }
    lessonData.mediaFiles = allMediaFiles;

    console.log('🔍 Final media files count:', allMediaFiles.length);
    console.log('🔍 Final media files:', JSON.stringify(allMediaFiles, null, 2));
    console.log('Lesson data before creation:', JSON.stringify(lessonData, null, 2));

    // Create lesson
    console.log('Creating lesson in database...');
    const lesson = await createLesson(lessonData);
    console.log('Lesson created successfully:', lesson.id);

    return sendResponse(res, 201, 'Lesson created successfully', lesson);
  } catch (error) {
    console.error('Lesson creation failed:', error);
    if (error instanceof RequestError) {
      throw error;
    }
    throw new RequestError(`Lesson creation failed: ${error}`, 500);
  }
};

export const getAllLessonsController = async (req: Request, res: Response) => {
  try {
    const { courseId, isPublished } = req.query;
    const filter: any = {};

    if (courseId) filter.courseId = courseId;
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';

    const lessons = await getAllLessons(filter);
    console.log('Retrieved lessons:', lessons.length);
    return sendResponse(res, 200, 'Lessons retrieved successfully', lessons);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getLessonsByCourseController = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const lessons = await getLessonsByCourse(courseId);
    return sendResponse(res, 200, 'Course lessons retrieved successfully', lessons);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getPublishedLessonsController = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.query;
    const lessons = await getPublishedLessons(courseId as string);
    return sendResponse(res, 200, 'Published lessons retrieved successfully', lessons);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getLessonByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const lesson = await getLessonById(id);

    if (!lesson) {
      throw new RequestError('Lesson not found', 404);
    }

    return sendResponse(res, 200, 'Lesson retrieved successfully', lesson);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateLessonController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Parse array fields from JSON strings
    if (updateData.objectives && typeof updateData.objectives === 'string') {
      try {
        updateData.objectives = JSON.parse(updateData.objectives);
      } catch (error) {
        console.error('Error parsing objectives:', error);
        updateData.objectives = [];
      }
    }
    if (updateData.resources && typeof updateData.resources === 'string') {
      try {
        updateData.resources = JSON.parse(updateData.resources);
      } catch (error) {
        console.error('Error parsing resources:', error);
        updateData.resources = [];
      }
    }
    if (updateData.preUploadedMediaFiles && typeof updateData.preUploadedMediaFiles === 'string') {
      try {
        console.log('🔍 Raw pre-uploaded media files string (update):', updateData.preUploadedMediaFiles);
        updateData.preUploadedMediaFiles = JSON.parse(updateData.preUploadedMediaFiles);
        console.log('🔍 Parsed pre-uploaded media files (update):', updateData.preUploadedMediaFiles);
      } catch (error) {
        console.error('Error parsing pre-uploaded media files (update):', error);
        updateData.preUploadedMediaFiles = [];
      }
    }
    if (updateData.removedMediaFiles && typeof updateData.removedMediaFiles === 'string') {
      try {
        console.log('🔍 Raw removed media files string (update):', updateData.removedMediaFiles);
        updateData.removedMediaFiles = JSON.parse(updateData.removedMediaFiles);
        console.log('🔍 Parsed removed media files (update):', updateData.removedMediaFiles);
      } catch (error) {
        console.error('Error parsing removed media files (update):', error);
        updateData.removedMediaFiles = [];
      }
    }

    // Handle thumbnail upload
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    if (files && files['thumbnail'] && files['thumbnail'][0]) {
      const thumbnailFile = files['thumbnail'][0];
      console.log(`Uploading lesson thumbnail: ${thumbnailFile.originalname} (${thumbnailFile.size} bytes)`);
      try {
        const result = await GCSService.uploadFile(thumbnailFile, 'lessons');
        updateData.thumbnail = result.url;
        console.log(`Lesson thumbnail uploaded successfully: ${result.url}`);
      } catch (uploadError) {
        console.error('Failed to upload thumbnail:', uploadError);
        throw new RequestError(`Failed to upload thumbnail: ${uploadError}`, 500);
      }
    }

    // Handle new media files upload
    if (files && files['mediaFiles'] && Array.isArray(files['mediaFiles'])) {
      console.log(`Processing ${files['mediaFiles'].length} new media files...`);

      const newMediaFiles: MediaFile[] = [];
      for (let i = 0; i < files['mediaFiles'].length; i++) {
        const file = files['mediaFiles'][i];
        try {
          console.log(`Uploading new media file ${i + 1}: ${file.originalname} (${file.size} bytes)`);
          const result = await GCSService.uploadFile(file, 'lessons');

          // Determine file type based on mimetype
          let fileType: 'VIDEO' | 'AUDIO' | 'IMAGE' | 'PDF' | 'DOCUMENT' = 'DOCUMENT';
          if (file.mimetype.startsWith('video/')) {
            fileType = 'VIDEO';
          } else if (file.mimetype.startsWith('audio/')) {
            fileType = 'AUDIO';
          } else if (file.mimetype.startsWith('image/')) {
            fileType = 'IMAGE';
          } else if (file.mimetype === 'application/pdf') {
            fileType = 'PDF';
          }

          const mediaFile: MediaFile = {
            id: `media_${Date.now()}_${i}`,
            title: file.originalname,
            url: result.url,
            type: fileType,
            size: file.size,
            order: i,
          };

          newMediaFiles.push(mediaFile);
          console.log(`New media file ${i + 1} uploaded successfully: ${result.url}`);
        } catch (uploadError) {
          console.error(`Failed to upload new media file ${i + 1}:`, uploadError);
          throw new RequestError(`Failed to upload media file ${file.originalname}: ${uploadError}`, 500);
        }
      }

      // Add new media files to existing ones
      if (updateData.mediaFiles && Array.isArray(updateData.mediaFiles)) {
        updateData.mediaFiles = [...updateData.mediaFiles, ...newMediaFiles];
      } else {
        updateData.mediaFiles = newMediaFiles;
      }
    }

    // Handle pre-uploaded media files (from video upload service)
    if (updateData.preUploadedMediaFiles !== undefined) {
      console.log('🔍 ========== BACKEND UPDATE DEBUG ==========');
      console.log('🔍 Pre-uploaded media files (remaining after removals):', updateData.preUploadedMediaFiles.length);
      console.log('🔍 Pre-uploaded files:', updateData.preUploadedMediaFiles.map((f: MediaFile) => f.title));

      // Use ONLY the pre-uploaded files (these are the remaining files after removals)
      // If empty array, this means all files were removed
      updateData.mediaFiles = updateData.preUploadedMediaFiles;

      console.log('🔍 Final media files for update (after removals):', updateData.mediaFiles.length);
      console.log('🔍 Final media files details:', updateData.mediaFiles.map((f: MediaFile) => f.title));
      console.log('🔍 ==========================================');
    }

    // Handle removed media files - just for logging
    if (updateData.removedMediaFiles && Array.isArray(updateData.removedMediaFiles)) {
      console.log('🔍 Files that were removed:', updateData.removedMediaFiles.length);
      console.log('🔍 Removed files:', updateData.removedMediaFiles.map((f: MediaFile) => f.title));
    }

    const lesson = await updateLesson(id, updateData);

    if (!lesson) {
      throw new RequestError('Lesson not found', 404);
    }

    return sendResponse(res, 200, 'Lesson updated successfully', lesson);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteLessonController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteLesson(id);

    if (!deleted) {
      throw new RequestError('Lesson not found', 404);
    }

    return sendResponse(res, 200, 'Lesson deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const searchLessonsController = async (req: Request, res: Response) => {
  try {
    const { q, courseId, isPublished } = req.query;
    const results = await searchLessons(q as string, {
      courseId: courseId as string,
      isPublished: isPublished === 'true',
    });
    return sendResponse(res, 200, 'Search completed successfully', results);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const reorderLessonsController = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const { lessonOrders } = req.body;

    if (!Array.isArray(lessonOrders)) {
      throw new RequestError('lessonOrders must be an array', 400);
    }

    await reorderLessons(courseId, lessonOrders);
    return sendResponse(res, 200, 'Lessons reordered successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const addMediaFileController = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;

    if (!req.file) {
      throw new RequestError('No media file uploaded', 400);
    }

    console.log(`Uploading media file: ${req.file.originalname} (${req.file.size} bytes)`);
    const result = await GCSService.uploadFile(req.file, 'lessons');

    // Determine file type based on mimetype
    let fileType: 'VIDEO' | 'AUDIO' | 'IMAGE' | 'PDF' | 'DOCUMENT' = 'DOCUMENT';
    if (req.file.mimetype.startsWith('video/')) {
      fileType = 'VIDEO';
    } else if (req.file.mimetype.startsWith('audio/')) {
      fileType = 'AUDIO';
    } else if (req.file.mimetype.startsWith('image/')) {
      fileType = 'IMAGE';
    } else if (req.file.mimetype === 'application/pdf') {
      fileType = 'PDF';
    }

    const mediaFile: MediaFile = {
      id: `media_${Date.now()}`,
      title: req.file.originalname,
      url: result.url,
      type: fileType,
      size: req.file.size,
      order: 0, // Will be updated by the service
    };

    const lesson = await addMediaFileToLesson(lessonId, mediaFile);

    if (!lesson) {
      throw new RequestError('Lesson not found', 404);
    }

    return sendResponse(res, 200, 'Media file added successfully', lesson);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const removeMediaFileController = async (req: Request, res: Response) => {
  try {
    const { lessonId, mediaFileId } = req.params;

    const lesson = await removeMediaFileFromLesson(lessonId, mediaFileId);

    if (!lesson) {
      throw new RequestError('Lesson or media file not found', 404);
    }

    return sendResponse(res, 200, 'Media file removed successfully', lesson);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};