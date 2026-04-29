import { Request, Response } from 'express';
import { sendResponse } from '../utils/response.utils';
import { RequestError } from '../utils/globalErrorHandler';
import GCSService from '../services/gcs.service';
import { progressTracker } from '../utils/progress-tracker';
import { v4 as uuidv4 } from 'uuid';

// Helper function to format bytes
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / (k ** i)).toFixed(2)) + ' ' + sizes[i];
};

export const uploadImage = async (req: Request, res: Response) => {
  if (!req.files) {
    throw new RequestError('files is required', 400);
  }

  const imageFiles = req.files as Express.Multer.File[];

  if (!imageFiles.length)
    throw new RequestError('Please upload your local images', 400);

  try {
    console.log(`Processing ${imageFiles.length} image files...`);

    // Upload files to GCS
    const uploadPromises = imageFiles.map(async (file) => {
      console.log(`Uploading image: ${file.originalname} (${file.size} bytes)`);
      const result = await GCSService.uploadFile(file, 'images');
      console.log(`Image uploaded successfully: ${result.url}`);
      return result.url;
    });

    const imageUrls = await Promise.all(uploadPromises);

    return sendResponse(res, 200, 'Uploaded images to Google Cloud Storage', {
      image_urls: imageUrls,
      count: imageUrls.length
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    throw new RequestError(`Failed to upload images: ${error}`, 500);
  }
};

export const uploadVideo = async (req: Request, res: Response) => {
  if (!req.files) {
    throw new RequestError('files is required', 400);
  }

  const videoFiles = req.files as Express.Multer.File[];

  if (!videoFiles.length)
    throw new RequestError('Please upload your local videos', 400);

  try {
    console.log(`Processing ${videoFiles.length} video files...`);

    // Generate upload IDs for progress tracking
    const uploadIds = videoFiles.map(() => uuidv4());

    // Upload files to GCS with progress tracking
    const uploadPromises = videoFiles.map(async (file, index) => {
      const uploadId = uploadIds[index];

      // Initialize progress tracking immediately
      progressTracker.setProgress(uploadId, {
        uploadId,
        fileName: file.originalname,
        totalBytes: file.size,
        uploadedBytes: 0,
        percentage: 0,
        status: 'uploading'
      });

      // Clean filename for display (handle encoding issues)
      const cleanFilename = Buffer.from(file.originalname, 'latin1').toString('utf8');

      console.log(`\n🚀 Starting GCS upload: ${cleanFilename} (${formatBytes(file.size)})`);
      console.log(`📹 [${cleanFilename}] Starting upload to Google Cloud Storage...`);

      // Track upload start time for realistic progress
      const uploadStartTime = Date.now();
      let lastProgressUpdate = 0;
      let progressInterval: NodeJS.Timeout | null = null;

      // Start single progress display
      console.log(`📹 [${cleanFilename}] ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0.0% (0 B/${formatBytes(file.size)})`);

      // Start a time-based progress simulation that matches real upload speed
      progressInterval = setInterval(() => {
        const elapsedTime = Date.now() - uploadStartTime;

        // More realistic time estimation based on file size
        // Small files (< 50MB): 2-5 seconds
        // Medium files (50-200MB): 5-15 seconds  
        // Large files (200MB+): 15-60 seconds
        let estimatedTotalTime;
        if (file.size < 50 * 1024 * 1024) {
          estimatedTotalTime = Math.max(3000, (file.size / (1024 * 1024)) * 200); // 200ms per MB for small files
        } else if (file.size < 200 * 1024 * 1024) {
          estimatedTotalTime = Math.max(5000, (file.size / (1024 * 1024)) * 100); // 100ms per MB for medium files
        } else {
          estimatedTotalTime = Math.max(15000, (file.size / (1024 * 1024)) * 50); // 50ms per MB for large files
        }

        const timeProgress = Math.min((elapsedTime / estimatedTotalTime) * 100, 95); // Cap at 95% for time-based

        // Only update if we've made progress (avoid going backwards)
        if (timeProgress > lastProgressUpdate) {
          lastProgressUpdate = timeProgress;
          const uploadedBytes = Math.round((timeProgress / 100) * file.size);

          const barLength = 30;
          const filledLength = Math.round((timeProgress / 100) * barLength);
          const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);

          // Use \r to return to beginning of line and overwrite
          process.stdout.write(`\r📹 [${cleanFilename}] ${bar} ${timeProgress.toFixed(1)}% (${formatBytes(uploadedBytes)}/${formatBytes(file.size)})`);
        }
      }, 200);  // Update every 200ms for smooth progress

      // Add a timeout to force completion if GCS progress doesn't work
      const uploadTimeout = setTimeout(() => {
        if (progressInterval) {
          clearInterval(progressInterval);
        }
        // Force show 100% completion
        const barLength = 30;
        const bar = '█'.repeat(barLength);
        process.stdout.write(`\r📹 [${cleanFilename}] ${bar} 100.0% (${formatBytes(file.size)}/${formatBytes(file.size)})`);
        console.log(`\n⏰ [${cleanFilename}] Upload timeout - assuming completion`);
      }, 120000); // Increased to 2 minutes for very large files

      // Upload to GCS with real-time progress tracking
      const result = await GCSService.uploadFile(file, 'videos', (progress) => {
        // Clear time-based simulation and show real progress
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null; // Prevent multiple clears
        }

        const uploadedBytes = Math.round((progress / 100) * file.size);

        // Create a visual progress bar for terminal
        const barLength = 30;
        const filledLength = Math.round((progress / 100) * barLength);
        const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);

        // Use \r to return to beginning of line and overwrite
        process.stdout.write(`\r📹 [${cleanFilename}] ${bar} ${progress.toFixed(1)}% (${formatBytes(uploadedBytes)}/${formatBytes(file.size)})`);

        progressTracker.setProgress(uploadId, {
          percentage: progress,
          uploadedBytes: uploadedBytes,
          status: progress === 100 ? 'completed' : 'uploading'
        });
      });


      console.log(`Video uploaded successfully to GCS: ${result.url}`);

      // Clear progress interval and timeout
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      clearTimeout(uploadTimeout);

      // Show completion progress bar
      const barLength = 30;
      const bar = '█'.repeat(barLength);
      console.log(`\n✅ [${cleanFilename}] ${bar} 100.0% (${formatBytes(file.size)}/${formatBytes(file.size)}) - COMPLETED!`);

      progressTracker.setProgress(uploadId, {
        percentage: 100,
        uploadedBytes: file.size,
        status: 'completed'
      });

      return { url: result.url, uploadId };
    });

    const results = await Promise.all(uploadPromises);
    const videoUrls = results.map(r => r.url);

    // Show upload summary
    console.log(`\n🎉 Upload Summary:`);
    console.log(`   📁 Files uploaded: ${videoUrls.length}`);
    console.log(`   💾 Total size: ${formatBytes(videoFiles.reduce((sum, file) => sum + file.size, 0))}`);
    console.log(`   🌐 URLs generated: ${videoUrls.length}`);
    console.log(`   ⏱️  Upload completed at: ${new Date().toLocaleTimeString()}\n`);

    return sendResponse(res, 200, 'Uploaded videos to Google Cloud Storage', {
      video_urls: videoUrls,
      upload_ids: results.map(r => r.uploadId),
      count: videoUrls.length
    });
  } catch (error) {
    console.error('Error uploading videos:', error);
    throw new RequestError(`Failed to upload videos: ${error}`, 500);
  }
};

export const uploadDocument = async (req: Request, res: Response) => {
  if (!req.files) {
    throw new RequestError('files is required', 400);
  }

  const documentFiles = req.files as Express.Multer.File[];

  if (!documentFiles.length)
    throw new RequestError('Please upload your local documents', 400);

  try {
    console.log(`Processing ${documentFiles.length} document files...`);

    // Upload files to GCS
    const uploadPromises = documentFiles.map(async (file) => {
      console.log(`Uploading document: ${file.originalname} (${file.size} bytes)`);
      const result = await GCSService.uploadFile(file, 'documents');
      console.log(`Document uploaded successfully: ${result.url}`);
      return result.url;
    });

    const documentUrls = await Promise.all(uploadPromises);

    return sendResponse(res, 200, 'Uploaded documents to Google Cloud Storage', {
      document_urls: documentUrls,
      count: documentUrls.length
    });
  } catch (error) {
    console.error('Error uploading documents:', error);
    throw new RequestError(`Failed to upload documents: ${error}`, 500);
  }
};

export const testGCSConnection = async (req: Request, res: Response) => {
  try {
    console.log('Testing GCS connection...');
    const isConnected = await GCSService.testConnection();

    if (isConnected) {
      return sendResponse(res, 200, 'Google Cloud Storage connection successful', {
        connected: true,
        message: 'Successfully connected to Google Cloud Storage'
      });
    } else {
      throw new RequestError('Failed to connect to Google Cloud Storage', 500);
    }
  } catch (error) {
    console.error('GCS connection test error:', error);
    throw new RequestError(`GCS connection failed: ${error}`, 500);
  }
};

export const checkBucketPermissions = async (req: Request, res: Response) => {
  try {
    console.log('Checking bucket permissions...');
    const permissions = await GCSService.checkBucketPermissions();

    return sendResponse(res, 200, 'Bucket permissions checked', {
      isPublic: permissions.isPublic,
      hasUniformAccess: permissions.hasUniformAccess,
      recommendations: permissions.recommendations,
      message: permissions.isPublic
        ? 'Bucket is publicly accessible'
        : 'Bucket is not publicly accessible - check recommendations'
    });
  } catch (error) {
    console.error('Bucket permissions check error:', error);
    throw new RequestError(`Failed to check bucket permissions: ${error}`, 500);
  }
};

export const getUploadProgress = async (req: Request, res: Response) => {
  const { uploadId } = req.params;

  if (!uploadId) {
    throw new RequestError('Upload ID is required', 400);
  }

  const progress = progressTracker.getProgress(uploadId);

  if (!progress) {
    throw new RequestError('Upload progress not found', 404);
  }

  return sendResponse(res, 200, 'Upload progress retrieved successfully', progress);
};
