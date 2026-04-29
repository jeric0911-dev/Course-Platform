import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance with auth token
const createApiInstance = () => {
  const token = sessionStorage.getItem('accessToken');
  console.log('Large Upload API - Token from localStorage:', token ? 'Present' : 'Missing');

  if (!token) {
    console.error('No access token found in localStorage');
    throw new Error('Authentication required. Please log in again.');
  }

  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    timeout: 300000, // 5 minutes timeout for large uploads
  });
};

export interface UploadProgress {
  bytesUploaded: number;
  totalBytes: number;
  percentage: number;
  isComplete: boolean;
}

export interface UploadSession {
  uploadId: string;
  fileName: string;
  totalSize: number;
}

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
  uploadId?: string;
  progressHistory?: UploadProgress[];
}

export interface UploadOptions {
  folder?: string;
  chunkSize?: number;
  onProgress?: (progress: UploadProgress) => void;
  onError?: (error: any) => void;
}

class LargeUploadAPI {
  /**
   * Start a resumable upload session
   */
  static async startUpload(file: File, options: UploadOptions = {}): Promise<UploadSession> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', options.folder || 'uploads');
      formData.append('chunkSize', String(options.chunkSize || 8 * 1024 * 1024));

      console.log('Starting upload for file:', file.name);
      const apiInstance = createApiInstance();
      console.log('API instance headers:', apiInstance.defaults.headers);
      console.log('API base URL:', API_BASE_URL);
      console.log('Full request URL:', `${API_BASE_URL}/large-upload/start`);

      const response = await apiInstance.post('/large-upload/start', formData);
      console.log('Upload start response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Failed to start upload:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        console.error('Response headers:', error.response.headers);
      }
      throw error;
    }
  }

  /**
   * Upload large file with progress tracking
   */
  static async uploadLargeFile(file: File, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', options.folder || 'uploads');
      formData.append('chunkSize', String(options.chunkSize || 8 * 1024 * 1024));

      const response = await createApiInstance().post('/large-upload/upload', formData, {
        onUploadProgress: (progressEvent) => {
          if (options.onProgress) {
            const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
            options.onProgress({
              bytesUploaded: progressEvent.loaded,
              totalBytes: progressEvent.total!,
              percentage,
              isComplete: false,
            });
          }
        },
      });

      return response.data.data;
    } catch (error) {
      console.error('Failed to upload large file:', error);
      if (options.onError) {
        options.onError(error);
      }
      throw error;
    }
  }

  /**
   * Resume interrupted upload
   */
  static async resumeUpload(uploadId: string, file: File, options: UploadOptions = {}): Promise<UploadResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('chunkSize', String(options.chunkSize || 8 * 1024 * 1024));

      const response = await createApiInstance().post(`/large-upload/resume/${uploadId}`, formData, {
        onUploadProgress: (progressEvent) => {
          if (options.onProgress) {
            const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
            options.onProgress({
              bytesUploaded: progressEvent.loaded,
              totalBytes: progressEvent.total!,
              percentage,
              isComplete: false,
            });
          }
        },
      });

      return response.data.data;
    } catch (error) {
      console.error('Failed to resume upload:', error);
      if (options.onError) {
        options.onError(error);
      }
      throw error;
    }
  }

  /**
   * Get upload progress
   */
  static async getUploadProgress(uploadId: string): Promise<UploadProgress> {
    try {
      const response = await createApiInstance().get(`/large-upload/progress/${uploadId}`);
      return response.data.data;
    } catch (error) {
      console.error('Failed to get upload progress:', error);
      throw error;
    }
  }

  /**
   * Cancel upload
   */
  static async cancelUpload(uploadId: string): Promise<void> {
    try {
      await createApiInstance().delete(`/large-upload/cancel/${uploadId}`);
    } catch (error) {
      console.error('Failed to cancel upload:', error);
      throw error;
    }
  }

  /**
   * Upload with automatic retry and resume capability
   */
  static async uploadWithRetry(file: File, options: UploadOptions = {}): Promise<UploadResult> {
    const maxRetries = 3;
    let uploadSession: UploadSession | null = null;

    // eslint-disable-next-line no-await-in-loop
    for (let retryCount = 0; retryCount < maxRetries; retryCount += 1) {
      try {
        if (retryCount === 0) {
          // First attempt - start new upload
          // eslint-disable-next-line no-await-in-loop
          uploadSession = await LargeUploadAPI.startUpload(file, options);
          // eslint-disable-next-line no-await-in-loop
          return await LargeUploadAPI.uploadLargeFile(file, options);
        }
        if (uploadSession) {
          // Retry - resume upload
          // eslint-disable-next-line no-await-in-loop
          return await LargeUploadAPI.resumeUpload(uploadSession.uploadId, file, options);
        }
      } catch (error) {
        console.error(`Upload attempt ${retryCount + 1} failed:`, error);

        if (retryCount >= maxRetries - 1) {
          throw error;
        }

        // Wait before retry (exponential backoff)
        const delay = (2 ** (retryCount + 1)) * 1000;
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Upload failed after maximum retries');
  }
}

export const largeUploadAPI = LargeUploadAPI;
export default largeUploadAPI;
