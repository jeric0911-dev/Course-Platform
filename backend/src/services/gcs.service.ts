import { Storage } from '@google-cloud/storage';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

// Lazy initialization of Google Cloud Storage
let storage: Storage | null = null;
let bucketName: string | null = null;

// Initialize Google Cloud Storage with proper error handling
function initializeGCS() {
  if (storage) return storage;

  console.log('Initializing Google Cloud Storage...');
  console.log('Environment variables:');
  console.log('GOOGLE_CLOUD_PROJECT_ID:', process.env.GOOGLE_CLOUD_PROJECT_ID);
  console.log('GOOGLE_CLOUD_BUCKET_NAME:', process.env.GOOGLE_CLOUD_BUCKET_NAME);
  console.log('GOOGLE_CLOUD_KEY_FILE:', process.env.GOOGLE_CLOUD_KEY_FILE);
  console.log('GOOGLE_CLOUD_CREDENTIALS:', process.env.GOOGLE_CLOUD_CREDENTIALS ? 'Set' : 'Not set');

  // Validate required environment variables
  if (!process.env.GOOGLE_CLOUD_PROJECT_ID) {
    throw new Error('GOOGLE_CLOUD_PROJECT_ID environment variable is required');
  }

  if (!process.env.GOOGLE_CLOUD_BUCKET_NAME) {
    throw new Error('GOOGLE_CLOUD_BUCKET_NAME environment variable is required');
  }

  // Check if we have either key file or credentials
  if (!process.env.GOOGLE_CLOUD_KEY_FILE && !process.env.GOOGLE_CLOUD_CREDENTIALS) {
    throw new Error('Either GOOGLE_CLOUD_KEY_FILE or GOOGLE_CLOUD_CREDENTIALS environment variable is required');
  }

  const config: any = {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  };

  // Use key file if provided
  if (process.env.GOOGLE_CLOUD_KEY_FILE) {
    config.keyFilename = process.env.GOOGLE_CLOUD_KEY_FILE;
    console.log('Using key file:', process.env.GOOGLE_CLOUD_KEY_FILE);
  }

  // Use credentials JSON if provided
  if (process.env.GOOGLE_CLOUD_CREDENTIALS) {
    try {
      config.credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS);
      console.log('Using credentials from environment variable');
    } catch (error) {
      throw new Error('Invalid GOOGLE_CLOUD_CREDENTIALS JSON format');
    }
  }

  try {
    storage = new Storage(config);
    bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME;

    console.log(`GCS initialized successfully with project: ${config.projectId}, bucket: ${bucketName}`);
    return storage;
  } catch (error) {
    console.error('Failed to initialize GCS:', error);
    throw new Error(`Failed to initialize Google Cloud Storage: ${error}`);
  }
}

// Get bucket instance
function getBucket() {
  if (!storage || !bucketName) {
    initializeGCS();
  }
  return storage!.bucket(bucketName!);
}

export interface UploadResult {
  filename: string;
  url: string;
  size: number;
  mimetype: string;
}

export class GCSService {
  /**
   * Upload a file to Google Cloud Storage
   */
  static async uploadFile(
    file: Express.Multer.File,
    folder: string = 'uploads',
    onProgress?: (progress: number) => void
  ): Promise<UploadResult> {
    try {
      // Initialize GCS if not already done
      initializeGCS();
      const bucket = getBucket();

      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const fileName = `${folder}/${uuidv4()}${fileExtension}`;

      console.log(`Uploading file: ${file.originalname} as ${fileName}`);

      // Create file reference
      const fileRef = bucket.file(fileName);

      // Upload file with resumable uploads for progress tracking
      const stream = fileRef.createWriteStream({
        metadata: {
          contentType: file.mimetype,
          metadata: {
            originalName: file.originalname,
          },
        },
        resumable: true, // Enable resumable uploads for progress tracking
        validation: 'crc32c',
      });

      return new Promise((resolve, reject) => {
        let uploadedBytes = 0;
        const totalBytes = file.size;

        stream.on('error', (error) => {
          console.error('Error uploading to GCS:', error);
          reject(new Error(`Upload failed: ${error.message}`));
        });

        // Track progress by monitoring data chunks
        stream.on('data', (chunk) => {
          uploadedBytes += chunk.length;
          if (onProgress) {
            const percentage = Math.round((uploadedBytes / totalBytes) * 100);
            console.log(`📊 GCS Progress: ${percentage}% (${uploadedBytes}/${totalBytes} bytes)`);
            onProgress(percentage);
          }
        });

        stream.on('finish', async () => {
          try {
            console.log(`File uploaded successfully: ${fileName}`);

            // Check if bucket has uniform bucket-level access
            try {
              const [metadata] = await bucket.getMetadata();
              const hasUniformAccess = metadata.iamConfiguration?.uniformBucketLevelAccess?.enabled;

              if (hasUniformAccess) {
                console.log(`Bucket has uniform bucket-level access enabled. File will be accessible if bucket is public.`);
                // For uniform bucket-level access, we don't need to make individual files public
                // The bucket-level permissions will handle access
              } else {
                // Make file publicly accessible (for non-uniform buckets)
                await fileRef.makePublic();
                console.log(`File made public: ${fileName}`);
              }
            } catch (accessError) {
              console.log(`Could not check bucket access settings, assuming uniform access: ${accessError instanceof Error ? accessError.message : String(accessError)}`);
              // Continue without making file public - assume uniform access
            }

            // Get public URL
            const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;

            resolve({
              filename: fileName,
              url: publicUrl,
              size: file.size,
              mimetype: file.mimetype,
            });
          } catch (error) {
            console.error('Error in post-upload processing:', error);
            reject(new Error(`Failed to process uploaded file: ${error}`));
          }
        });

        stream.end(file.buffer);
      });
    } catch (error) {
      console.error('GCS upload error:', error);
      throw new Error(`GCS upload failed: ${error}`);
    }
  }

  /**
   * Upload multiple files to Google Cloud Storage
   */
  static async uploadFiles(
    files: Express.Multer.File[],
    folder: string = 'uploads'
  ): Promise<UploadResult[]> {
    try {
      const uploadPromises = files.map(file => this.uploadFile(file, folder));
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('GCS multiple upload error:', error);
      throw new Error(`Multiple upload failed: ${error}`);
    }
  }

  /**
   * Delete a file from Google Cloud Storage
   */
  static async deleteFile(fileName: string): Promise<boolean> {
    try {
      initializeGCS();
      const bucket = getBucket();
      const fileRef = bucket.file(fileName);
      await fileRef.delete();
      console.log(`File deleted: ${fileName}`);
      return true;
    } catch (error) {
      console.error('GCS delete error:', error);
      return false;
    }
  }

  /**
   * Delete multiple files from Google Cloud Storage
   */
  static async deleteFiles(fileNames: string[]): Promise<boolean> {
    try {
      const deletePromises = fileNames.map(fileName => this.deleteFile(fileName));
      await Promise.all(deletePromises);
      return true;
    } catch (error) {
      console.error('GCS multiple delete error:', error);
      return false;
    }
  }

  /**
   * Get file metadata from Google Cloud Storage
   */
  static async getFileMetadata(fileName: string) {
    try {
      initializeGCS();
      const bucket = getBucket();
      const fileRef = bucket.file(fileName);
      const [metadata] = await fileRef.getMetadata();
      return metadata;
    } catch (error) {
      console.error('GCS get metadata error:', error);
      throw new Error(`Failed to get metadata: ${error}`);
    }
  }

  /**
   * Check if file exists in Google Cloud Storage
   */
  static async fileExists(fileName: string): Promise<boolean> {
    try {
      initializeGCS();
      const bucket = getBucket();
      const fileRef = bucket.file(fileName);
      const [exists] = await fileRef.exists();
      return exists;
    } catch (error) {
      console.error('GCS file exists error:', error);
      return false;
    }
  }

  /**
   * Generate signed URL for private file access
   */
  static async getSignedUrl(
    fileName: string,
    expiration: number = 60 * 60 * 24 // 24 hours
  ): Promise<string> {
    try {
      initializeGCS();
      const bucket = getBucket();
      const fileRef = bucket.file(fileName);
      const [signedUrl] = await fileRef.getSignedUrl({
        action: 'read',
        expires: Date.now() + expiration * 1000,
      });
      return signedUrl;
    } catch (error) {
      console.error('GCS signed URL error:', error);
      throw new Error(`Failed to generate signed URL: ${error}`);
    }
  }

  /**
   * Test GCS connection
   */
  static async testConnection(): Promise<boolean> {
    try {
      initializeGCS();
      const bucket = getBucket();

      // Try to get bucket metadata
      const [metadata] = await bucket.getMetadata();
      console.log('GCS connection test successful:', metadata.name);

      // Check bucket access configuration
      const hasUniformAccess = metadata.iamConfiguration?.uniformBucketLevelAccess?.enabled;
      console.log('Uniform bucket-level access:', hasUniformAccess ? 'Enabled' : 'Disabled');

      if (hasUniformAccess) {
        console.log('ℹ️  Bucket uses uniform bucket-level access. Make sure the bucket is publicly readable.');
      }

      return true;
    } catch (error) {
      console.error('GCS connection test failed:', error);
      return false;
    }
  }

  /**
   * Check bucket permissions and provide guidance
   */
  static async checkBucketPermissions(): Promise<{
    isPublic: boolean;
    hasUniformAccess: boolean;
    recommendations: string[];
  }> {
    try {
      initializeGCS();
      const bucket = getBucket();

      const [metadata] = await bucket.getMetadata();
      const hasUniformAccess = metadata.iamConfiguration?.uniformBucketLevelAccess?.enabled;

      // Test if bucket is publicly readable by trying to access a test file
      const testFileName = `permission-test-${Date.now()}.txt`;
      const testFile = bucket.file(testFileName);

      // Upload a test file
      await testFile.save('Permission test file', {
        metadata: { contentType: 'text/plain' }
      });

      // Try to make it public (this will fail if uniform access is enabled)
      let isPublic = false;
      try {
        if (!hasUniformAccess) {
          await testFile.makePublic();
          isPublic = true;
        }
      } catch (error) {
        console.log('Cannot make individual files public (uniform access enabled)');
      }

      // Test public access by trying to fetch the file
      try {
        const publicUrl = `https://storage.googleapis.com/${bucketName}/${testFileName}`;
        const response = await fetch(publicUrl);
        isPublic = response.ok;
      } catch (error) {
        isPublic = false;
      }

      // Clean up test file
      await testFile.delete();

      const recommendations: string[] = [];

      if (hasUniformAccess && !isPublic) {
        recommendations.push('Enable public access at bucket level: gsutil iam ch allUsers:objectViewer gs://your-bucket-name');
        recommendations.push('Or use signed URLs for private access');
      }

      if (!hasUniformAccess && !isPublic) {
        recommendations.push('Either enable uniform bucket-level access or make individual files public');
      }

      return {
        isPublic,
        hasUniformAccess: !!hasUniformAccess,
        recommendations
      };
    } catch (error) {
      console.error('Error checking bucket permissions:', error);
      return {
        isPublic: false,
        hasUniformAccess: false,
        recommendations: ['Check bucket configuration and permissions']
      };
    }
  }
}

export default GCSService;