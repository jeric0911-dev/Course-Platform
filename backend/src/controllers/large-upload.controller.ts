import { Request, Response } from 'express';
import { LargeFileUploadService, UploadProgress } from '../services/large-file-upload.service';
import { sendResponse } from '../utils/response.utils';
import { RequestError } from '../utils/error.utils';

export const startLargeUploadController = async (req: Request, res: Response) => {
  try {
    const { folder = 'uploads', chunkSize = 8 * 1024 * 1024 } = req.body;

    if (!req.file) {
      throw new RequestError('No file provided', 400);
    }

    const result = await LargeFileUploadService.startResumableUpload(
      req.file,
      folder,
      chunkSize
    );

    return sendResponse(res, 200, 'Upload session started', result);
  } catch (error) {
    throw new RequestError(`Failed to start upload: ${error}`, 500);
  }
};

export const uploadLargeFileController = async (req: Request, res: Response) => {
  try {
    const { folder = 'uploads', chunkSize = 8 * 1024 * 1024 } = req.body;

    if (!req.file) {
      throw new RequestError('No file provided', 400);
    }

    // Set up progress tracking
    const progressUpdates: UploadProgress[] = [];

    const onProgress = (progress: UploadProgress) => {
      progressUpdates.push(progress);
      console.log(`Upload progress: ${progress.percentage}%`);
    };

    const result = await LargeFileUploadService.uploadFileInChunks(
      req.file,
      folder,
      onProgress,
      chunkSize
    );

    return sendResponse(res, 200, 'File uploaded successfully', {
      ...result,
      progressHistory: progressUpdates,
    });
  } catch (error) {
    throw new RequestError(`Failed to upload file: ${error}`, 500);
  }
};

export const resumeUploadController = async (req: Request, res: Response) => {
  try {
    const { uploadId } = req.params;
    const { chunkSize = 8 * 1024 * 1024 } = req.body;

    if (!req.file) {
      throw new RequestError('No file provided', 400);
    }

    // Set up progress tracking
    const progressUpdates: UploadProgress[] = [];

    const onProgress = (progress: UploadProgress) => {
      progressUpdates.push(progress);
      console.log(`Resume upload progress: ${progress.percentage}%`);
    };

    const result = await LargeFileUploadService.resumeUpload(
      uploadId,
      req.file,
      onProgress
    );

    return sendResponse(res, 200, 'Upload resumed successfully', {
      ...result,
      progressHistory: progressUpdates,
    });
  } catch (error) {
    throw new RequestError(`Failed to resume upload: ${error}`, 500);
  }
};

export const getUploadProgressController = async (req: Request, res: Response) => {
  try {
    const { uploadId } = req.params;

    const progress = LargeFileUploadService.getUploadProgress(uploadId);

    if (!progress) {
      throw new RequestError('Upload session not found', 404);
    }

    return sendResponse(res, 200, 'Upload progress retrieved', progress);
  } catch (error) {
    throw new RequestError(`Failed to get upload progress: ${error}`, 500);
  }
};

export const cancelUploadController = async (req: Request, res: Response) => {
  try {
    const { uploadId } = req.params;

    const cancelled = await LargeFileUploadService.cancelUpload(uploadId);

    if (!cancelled) {
      throw new RequestError('Upload session not found', 404);
    }

    return sendResponse(res, 200, 'Upload cancelled successfully', { uploadId });
  } catch (error) {
    throw new RequestError(`Failed to cancel upload: ${error}`, 500);
  }
};
