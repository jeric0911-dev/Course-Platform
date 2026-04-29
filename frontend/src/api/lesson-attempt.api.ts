import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface LessonAttempt {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progress: number;
  timeSpent: number;
  startedAt: string;
  completedAt?: string;
  lastAccessedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface StartLessonRequest {
  courseId: string;
  lessonId: string;
}

export interface UpdateProgressRequest {
  lessonId: string;
  progress: number;
}

export interface CompleteLessonRequest {
  lessonId: string;
}

export interface LessonAvailability {
  canStart: boolean;
  reason?: string;
  previousLessonId?: string;
}

export const lessonAttemptApi = {
  // Start a lesson
  startLesson: async (request: StartLessonRequest): Promise<LessonAttempt> => {
    const response = await api.post('/lesson-attempts/start', request);
    return response.data.result;
  },

  // Update lesson progress
  updateProgress: async (request: UpdateProgressRequest): Promise<LessonAttempt> => {
    const response = await api.put('/lesson-attempts/progress', request);
    return response.data.result;
  },

  // Complete a lesson
  completeLesson: async (request: CompleteLessonRequest): Promise<LessonAttempt> => {
    const response = await api.post('/lesson-attempts/complete', request);
    return response.data.result;
  },

  // Get lesson attempt
  getLessonAttempt: async (lessonId: string): Promise<LessonAttempt | null> => {
    try {
      const response = await api.get(`/lesson-attempts/lesson/${lessonId}`);
      return response.data.result;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Get user course progress
  getUserCourseProgress: async (courseId: string): Promise<LessonAttempt[]> => {
    const response = await api.get(`/lesson-attempts/course/${courseId}/progress`);
    return response.data.result;
  },

  // Check if user can start a lesson
  canStartLesson: async (courseId: string, lessonId: string): Promise<LessonAvailability> => {
    const response = await api.get(`/lesson-attempts/course/${courseId}/lesson/${lessonId}/availability`);
    return response.data.result;
  }
};
