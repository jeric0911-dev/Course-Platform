import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      sessionStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Lesson interfaces
export interface MediaFile {
  id: string;
  title: string;
  url: string;
  type: 'VIDEO' | 'AUDIO' | 'IMAGE' | 'PDF' | 'DOCUMENT';
  size: number;
  duration?: number;
  thumbnail?: string;
  order: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;
  thumbnail?: string;
  mediaFiles: MediaFile[];
  duration: number;
  order: number;
  isPublished: boolean;
  isActive: boolean;
  resources: {
    title: string;
    url: string;
    type: 'PDF' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LINK';
  }[];
  objectives: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateLessonRequest {
  title: string;
  description: string;
  content: string;
  courseId: string;
  duration: number;
  order: number;
  objectives: string[];
  resources: {
    title: string;
    url: string;
    type: 'PDF' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LINK';
  }[];
  thumbnail?: File;
  mediaFiles?: File[];
  preUploadedMediaFiles?: MediaFile[]; // For files uploaded via large upload service
}

export interface UpdateLessonRequest {
  title?: string;
  description?: string;
  content?: string;
  courseId?: string;
  duration?: number;
  order?: number;
  objectives?: string[];
  resources?: {
    title: string;
    url: string;
    type: 'PDF' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LINK';
  }[];
  isPublished?: boolean;
  isActive?: boolean;
  mediaFiles?: File[];
  preUploadedMediaFiles?: MediaFile[]; // For files uploaded via large upload service
  removedMediaFiles?: MediaFile[]; // For files that were removed
}

export interface LessonFilters {
  courseId?: string;
  isPublished?: boolean;
}

// Lesson API functions
export const lessonApi = {
  // Get all lessons (admin only)
  getLessons: async (filters?: LessonFilters): Promise<Lesson[]> => {
    const params = new URLSearchParams();
    if (filters?.courseId) params.append('courseId', filters.courseId);
    if (filters?.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());

    const response = await api.get(`/lessons?${params.toString()}`);
    return response.data.result;
  },

  // Get lessons by course
  getLessonsByCourse: async (courseId: string): Promise<Lesson[]> => {
    const response = await api.get(`/courses/${courseId}/lessons`);
    return response.data.result;
  },

  // Get published lessons (public)
  getPublishedLessons: async (courseId?: string): Promise<Lesson[]> => {
    const params = courseId ? `?courseId=${courseId}` : '';
    const response = await api.get(`/lessons/published${params}`);
    return response.data.result;
  },

  // Get lesson by ID
  getLessonById: async (id: string): Promise<Lesson> => {
    const response = await api.get(`/lessons/${id}`);
    return response.data.result;
  },

  // Create lesson
  createLesson: async (lessonData: CreateLessonRequest): Promise<Lesson> => {
    const formData = new FormData();
    formData.append('title', lessonData.title);
    formData.append('description', lessonData.description);
    formData.append('content', lessonData.content);
    formData.append('courseId', lessonData.courseId);
    formData.append('duration', lessonData.duration.toString());
    formData.append('order', lessonData.order.toString());

    // Handle array fields - send as JSON strings
    formData.append('objectives', JSON.stringify(lessonData.objectives));
    formData.append('resources', JSON.stringify(lessonData.resources));

    // Handle thumbnail
    if (lessonData.thumbnail) {
      formData.append('thumbnail', lessonData.thumbnail);
    }

    // Handle media files
    if (lessonData.mediaFiles && lessonData.mediaFiles.length > 0) {
      lessonData.mediaFiles.forEach((file, index) => {
        formData.append('mediaFiles', file);
      });
    }

    // Handle pre-uploaded media files (from large upload service)
    if (lessonData.preUploadedMediaFiles && lessonData.preUploadedMediaFiles.length > 0) {
      formData.append('preUploadedMediaFiles', JSON.stringify(lessonData.preUploadedMediaFiles));
    }

    console.log('Sending lesson data:', {
      title: lessonData.title,
      description: lessonData.description,
      content: lessonData.content,
      courseId: lessonData.courseId,
      duration: lessonData.duration,
      order: lessonData.order,
      objectives: lessonData.objectives,
      resources: lessonData.resources,
      mediaFilesCount: lessonData.mediaFiles?.length || 0,
      preUploadedMediaFilesCount: lessonData.preUploadedMediaFiles?.length || 0,
      preUploadedMediaFiles: lessonData.preUploadedMediaFiles
    });

    const response = await api.post('/lessons', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Update lesson
  updateLesson: async (id: string, lessonData: UpdateLessonRequest): Promise<Lesson> => {
    const formData = new FormData();

    console.log('🔍 API - lessonData.duration:', lessonData.duration);
    console.log('🔍 API - lessonData.order:', lessonData.order);

    if (lessonData.title) formData.append('title', lessonData.title);
    if (lessonData.description) formData.append('description', lessonData.description);
    if (lessonData.content) formData.append('content', lessonData.content);
    if (lessonData.courseId) formData.append('courseId', lessonData.courseId);
    // Always send duration and order if they are defined (including 0)
    if (lessonData.duration !== undefined) {
      formData.append('duration', lessonData.duration.toString());
      console.log('🔍 API - Added duration to formData:', lessonData.duration.toString());
    }
    if (lessonData.order !== undefined) {
      formData.append('order', lessonData.order.toString());
      console.log('🔍 API - Added order to formData:', lessonData.order.toString());
    }
    if (lessonData.objectives) formData.append('objectives', JSON.stringify(lessonData.objectives));
    if (lessonData.resources) formData.append('resources', JSON.stringify(lessonData.resources));
    if (lessonData.isPublished !== undefined) formData.append('isPublished', lessonData.isPublished.toString());
    if (lessonData.isActive !== undefined) formData.append('isActive', lessonData.isActive.toString());

    // Handle media files
    if (lessonData.mediaFiles && lessonData.mediaFiles.length > 0) {
      lessonData.mediaFiles.forEach((file) => {
        formData.append('mediaFiles', file);
      });
    }

    // Handle pre-uploaded media files (from video upload service)
    // Always send this, even if empty array (to handle removals)
    if (lessonData.preUploadedMediaFiles !== undefined) {
      formData.append('preUploadedMediaFiles', JSON.stringify(lessonData.preUploadedMediaFiles));
    }

    // Handle removed media files
    if (lessonData.removedMediaFiles && lessonData.removedMediaFiles.length > 0) {
      formData.append('removedMediaFiles', JSON.stringify(lessonData.removedMediaFiles));
    }

    const response = await api.put(`/lessons/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Delete lesson
  deleteLesson: async (id: string): Promise<void> => {
    await api.delete(`/lessons/${id}`);
  },

  // Search lessons
  searchLessons: async (query: string, filters?: LessonFilters): Promise<Lesson[]> => {
    const params = new URLSearchParams();
    params.append('q', query);
    if (filters?.courseId) params.append('courseId', filters.courseId);
    if (filters?.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());

    const response = await api.get(`/lessons/search?${params.toString()}`);
    return response.data.result;
  },

  // Reorder lessons
  reorderLessons: async (courseId: string, lessonOrders: { lessonId: string; order: number }[]): Promise<void> => {
    await api.put(`/courses/${courseId}/lessons/reorder`, { lessonOrders });
  },

  // Add media file to lesson
  addMediaFile: async (lessonId: string, mediaFile: File): Promise<Lesson> => {
    const formData = new FormData();
    formData.append('mediaFile', mediaFile);

    const response = await api.post(`/lessons/${lessonId}/media`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Remove media file from lesson
  removeMediaFile: async (lessonId: string, mediaFileId: string): Promise<Lesson> => {
    const response = await api.delete(`/lessons/${lessonId}/media/${mediaFileId}`);
    return response.data.result;
  },
};

export default lessonApi;
