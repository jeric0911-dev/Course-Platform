import { Storage } from '@google-cloud/storage';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { Readable } from 'stream';

// Lazy initialization of Google Cloud Storage
let storage: Storage | null = null;
let bucketName: string | null = null;

// Initialize Google Cloud Storage
function initializeGCS() {
  if (storage) return storage;

  console.log('Initializing Google Cloud Storage for large file uploads...');

  const config: any = {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  };

  // Use key file if provided
  if (process.env.GOOGLE_CLOUD_KEY_FILE) {
    config.keyFilename = process.env.GOOGLE_CLOUD_KEY_FILE;
  }

  // Use credentials JSON if provided
  if (process.env.GOOGLE_CLOUD_CREDENTIALS) {
    try {
      config.credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS);
    } catch (error) {
      throw new Error('Invalid GOOGLE_CLOUD_CREDENTIALS JSON format');
    }
  }

  storage = new Storage(config);
  bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME!;
  console.log('GCS initialized successfully for large uploads');
  return storage;
}

function getBucket() {
  if (!storage || !bucketName) {
    throw new Error('GCS not initialized');
  }
  return storage.bucket(bucketName);
}

export interface ResumableUploadResult {
  url: string;
  fileName: string;
  size: number;
  uploadId?: string;
}

export interface UploadProgress {
  bytesUploaded: number;
  totalBytes: number;
  percentage: number;
  isComplete: boolean;
}

export class LargeFileUploadService {
  private static uploadSessions = new Map<string, any>();

  /**
   * Start a resumable upload session
   */
  static async startResumableUpload(
    file: Express.Multer.File,
    folder: string = 'uploads',
    chunkSize: number = 8 * 1024 * 1024 // 8MB chunks
  ): Promise<{ uploadId: string; fileName: string; totalSize: number }> {
    try {
      initializeGCS();
      const bucket = getBucket();

      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const fileName = `${folder}/${uuidv4()}${fileExtension}`;
      const uploadId = uuidv4();

      console.log(`Starting resumable upload: ${file.originalname} as ${fileName}`);

      // Create file reference
      const fileRef = bucket.file(fileName);

      // Create resumable upload
      const uploadStream = fileRef.createWriteStream({
        metadata: {
          contentType: file.mimetype,
          metadata: {
            originalName: file.originalname,
            uploadId: uploadId,
          },
        },
        resumable: true,
        chunkSize: chunkSize,
      });

      // Store upload session
      this.uploadSessions.set(uploadId, {
        uploadStream,
        fileName,
        totalSize: file.size,
        bytesUploaded: 0,
        isComplete: false,
        fileRef,
      });

      return {
        uploadId,
        fileName,
        totalSize: file.size,
      };
    } catch (error) {
      console.error('GCS resumable upload start error:', error);
      throw new Error(`Failed to start resumable upload: ${error}`);
    }
  }

  /**
   * Upload file in chunks with progress tracking
   */
  static async uploadFileInChunks(
    file: Express.Multer.File,
    folder: string = 'uploads',
    onProgress?: (progress: UploadProgress) => void,
    chunkSize: number = 8 * 1024 * 1024 // 8MB chunks
  ): Promise<ResumableUploadResult> {
    try {
      initializeGCS();
      const bucket = getBucket();

      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const fileName = `${folder}/${uuidv4()}${fileExtension}`;

      console.log(`Uploading large file: ${file.originalname} as ${fileName} (${file.size} bytes)`);

      // Create file reference
      const fileRef = bucket.file(fileName);

      // Create resumable upload stream
      const uploadStream = fileRef.createWriteStream({
        metadata: {
          contentType: file.mimetype,
          metadata: {
            originalName: file.originalname,
          },
        },
        resumable: true,
        chunkSize: chunkSize,
      });

      return new Promise((resolve, reject) => {
        let bytesUploaded = 0;

        // Track upload progress
        uploadStream.on('progress', (progress: any) => {
          bytesUploaded = progress.bytesWritten;
          const percentage = Math.round((bytesUploaded / file.size) * 100);

          if (onProgress) {
            onProgress({
              bytesUploaded,
              totalBytes: file.size,
              percentage,
              isComplete: false,
            });
          }

          console.log(`Upload progress: ${percentage}% (${bytesUploaded}/${file.size} bytes)`);
        });

        // Handle upload completion
        uploadStream.on('finish', async () => {
          try {
            // Make file public
            await fileRef.makePublic();

            const url = `https://storage.googleapis.com/${bucketName}/${fileName}`;

            if (onProgress) {
              onProgress({
                bytesUploaded: file.size,
                totalBytes: file.size,
                percentage: 100,
                isComplete: true,
              });
            }

            console.log(`Large file upload completed: ${url}`);
            resolve({
              url,
              fileName,
              size: file.size,
            });
          } catch (error) {
            console.error('Error making file public:', error);
            reject(error);
          }
        });

        // Handle upload errors
        uploadStream.on('error', (error: any) => {
          console.error('Upload stream error:', error);
          reject(error);
        });

        // Start upload
        const fileStream = new Readable();
        fileStream.push(file.buffer);
        fileStream.push(null);

        fileStream.pipe(uploadStream);
      });
    } catch (error) {
      console.error('GCS large file upload error:', error);
      throw new Error(`Large file upload failed: ${error}`);
    }
  }

  /**
   * Resume an interrupted upload
   */
  static async resumeUpload(
    uploadId: string,
    file: Express.Multer.File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<ResumableUploadResult> {
    try {
      const session = this.uploadSessions.get(uploadId);
      if (!session) {
        throw new Error('Upload session not found');
      }

      const { uploadStream, fileName, totalSize } = session;

      return new Promise((resolve, reject) => {
        let bytesUploaded = session.bytesUploaded;

        // Track upload progress
        uploadStream.on('progress', (progress: any) => {
          bytesUploaded = progress.bytesWritten;
          const percentage = Math.round((bytesUploaded / totalSize) * 100);

          if (onProgress) {
            onProgress({
              bytesUploaded,
              totalBytes: totalSize,
              percentage,
              isComplete: false,
            });
          }

          console.log(`Resume upload progress: ${percentage}% (${bytesUploaded}/${totalSize} bytes)`);
        });

        // Handle upload completion
        uploadStream.on('finish', async () => {
          try {
            await session.fileRef.makePublic();
            const url = `https://storage.googleapis.com/${bucketName}/${fileName}`;

            if (onProgress) {
              onProgress({
                bytesUploaded: totalSize,
                totalBytes: totalSize,
                percentage: 100,
                isComplete: true,
              });
            }

            // Clean up session
            this.uploadSessions.delete(uploadId);

            console.log(`Resumed upload completed: ${url}`);
            resolve({
              url,
              fileName,
              size: totalSize,
              uploadId,
            });
          } catch (error) {
            console.error('Error making file public:', error);
            reject(error);
          }
        });

        // Handle upload errors
        uploadStream.on('error', (error: any) => {
          console.error('Resume upload stream error:', error);
          reject(error);
        });

        // Resume upload
        const fileStream = new Readable();
        fileStream.push(file.buffer);
        fileStream.push(null);

        fileStream.pipe(uploadStream);
      });
    } catch (error) {
      console.error('GCS resume upload error:', error);
      throw new Error(`Resume upload failed: ${error}`);
    }
  }

  /**
   * Cancel an upload session
   */
  static async cancelUpload(uploadId: string): Promise<boolean> {
    try {
      const session = this.uploadSessions.get(uploadId);
      if (!session) {
        return false;
      }

      // Destroy the upload stream
      if (session.uploadStream && !session.uploadStream.destroyed) {
        session.uploadStream.destroy();
      }

      // Clean up session
      this.uploadSessions.delete(uploadId);

      console.log(`Upload session cancelled: ${uploadId}`);
      return true;
    } catch (error) {
      console.error('Error cancelling upload:', error);
      return false;
    }
  }

  /**
   * Get upload progress
   */
  static getUploadProgress(uploadId: string): UploadProgress | null {
    const session = this.uploadSessions.get(uploadId);
    if (!session) {
      return null;
    }

    const percentage = Math.round((session.bytesUploaded / session.totalSize) * 100);
    return {
      bytesUploaded: session.bytesUploaded,
      totalBytes: session.totalSize,
      percentage,
      isComplete: session.isComplete,
    };
  }
}
