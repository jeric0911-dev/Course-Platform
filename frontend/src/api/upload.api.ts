import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes for video uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    console.log('🔍 Upload API - Token from sessionStorage:', token ? 'Present' : 'Missing');
    console.log('🔍 Upload API - Request URL:', config.url);
    console.log('🔍 Upload API - Request method:', config.method);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔍 Upload API - Authorization header set:', `Bearer ${token.substring(0, 20)}...`);
    } else {
      console.error('❌ Upload API - No token found!');
    }

    console.log('🔍 Upload API - Final headers:', config.headers);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface UploadResult {
  success: boolean;
  message: string;
  data: {
    urls: string[];
    video_urls?: string[];
    image_urls?: string[];
    document_urls?: string[];
    fileNames: string[];
    upload_ids?: string[]; // Added for progress tracking
  };
}

export interface UploadProgress {
  uploadId: string;
  fileName: string;
  totalBytes: number;
  uploadedBytes: number;
  percentage: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

export interface UploadProgressCallback {
  bytesUploaded: number;
  totalBytes: number;
  percentage: number;
  isComplete: boolean;
}

class UploadAPI {
  /**
   * Get upload progress by upload ID
   */
  static async getUploadProgress(uploadId: string): Promise<UploadProgress> {
    try {
      const response = await api.get(`/upload/progress/${uploadId}`);
      return response.data.data;
    } catch (error: any) {
      console.error('Failed to get upload progress:', error);
      throw error;
    }
  }

  /**
   * Upload video files
   */
  static async uploadVideos(files: File[], onProgress?: (progress: UploadProgressCallback) => void): Promise<UploadResult> {
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('videos', file);
      });

      const response = await api.post('/upload/videos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress({
              bytesUploaded: progressEvent.loaded,
              totalBytes: progressEvent.total,
              percentage,
              isComplete: percentage === 100,
            });
          }
        },
      });

      console.log('🔍 Video upload response:', response.data);

      // Check if the response indicates success
      const isSuccess = response.status === 200 && response.data.result?.video_urls?.length > 0;

      // Transform the response to match our interface
      const result = {
        success: isSuccess,
        message: response.data.message || (isSuccess ? 'Upload successful' : 'Upload failed'),
        data: {
          urls: response.data.result?.video_urls || [],
          video_urls: response.data.result?.video_urls || [],
          fileNames: files.map(f => f.name),
          upload_ids: response.data.result?.upload_ids || [],
        }
      };

      console.log('🔍 Transformed result:', result);
      return result;
    } catch (error: any) {
      console.error('❌ Failed to upload videos:', error);
      if (error.response) {
        console.error('❌ Response data:', error.response.data);
        console.error('❌ Response status:', error.response.status);
        console.error('❌ Response headers:', error.response.headers);
      }
      throw error;
    }
  }

  /**
   * Upload image files
   */
  static async uploadImages(files: File[], onProgress?: (progress: UploadProgressCallback) => void): Promise<UploadResult> {
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      const response = await api.post('/upload/images', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress({
              bytesUploaded: progressEvent.loaded,
              totalBytes: progressEvent.total,
              percentage,
              isComplete: percentage === 100,
            });
          }
        },
      });

      return response.data;
    } catch (error) {
      console.error('Failed to upload images:', error);
      throw error;
    }
  }

  /**
   * Upload document files
   */
  static async uploadDocuments(files: File[], onProgress?: (progress: UploadProgressCallback) => void): Promise<UploadResult> {
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('documents', file);
      });

      const response = await api.post('/upload/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress({
              bytesUploaded: progressEvent.loaded,
              totalBytes: progressEvent.total,
              percentage,
              isComplete: percentage === 100,
            });
          }
        },
      });

      return response.data;
    } catch (error) {
      console.error('Failed to upload documents:', error);
      throw error;
    }
  }
}

export const uploadApi = UploadAPI;
export default uploadApi;
