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

// Types
export interface QuizQuestion {
  id: string;
  question: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_BLANK' | 'ESSAY';
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
  order: number;
}

export interface Quiz {
  id: string;
  lessonId: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit: number;
  passingScore: number;
  maxAttempts: number;
  isPublished: boolean;
  isActive: boolean;
  totalPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuizRequest {
  lessonId: string;
  title: string;
  description: string;
  timeLimit: number;
  passingScore: number;
  maxAttempts: number;
  isPublished?: boolean;
  questions?: QuizQuestion[];
}

export interface UpdateQuizRequest extends Partial<CreateQuizRequest> {
  isActive?: boolean;
}

export interface CreateQuestionRequest {
  question: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_BLANK' | 'ESSAY';
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
  order: number;
}

export interface UpdateQuestionRequest extends Partial<CreateQuestionRequest> { }

export interface QuizFilters {
  lessonId?: string;
  isPublished?: boolean;
}

// API functions
export const quizApi = {
  // Get all quizzes with optional filters
  getAllQuizzes: async (filters: QuizFilters = {}): Promise<Quiz[]> => {
    const params = new URLSearchParams();
    if (filters.lessonId) params.append('lessonId', filters.lessonId);
    if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());

    const response = await api.get(`/quizzes?${params.toString()}`);
    return response.data.result;
  },

  // Get quiz by ID
  getQuizById: async (id: string): Promise<Quiz> => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data.result;
  },

  // Get quizzes by lesson ID
  getQuizzesByLesson: async (lessonId: string): Promise<Quiz[]> => {
    const response = await api.get(`/quizzes/lesson/${lessonId}`);
    return response.data.result;
  },

  // Create new quiz
  createQuiz: async (quizData: CreateQuizRequest): Promise<Quiz> => {
    const response = await api.post(`/quizzes`, quizData);
    return response.data.result;
  },

  // Update quiz
  updateQuiz: async (id: string, quizData: UpdateQuizRequest): Promise<Quiz> => {
    const response = await api.put(`/quizzes/${id}`, quizData);
    return response.data.result;
  },

  // Delete quiz
  deleteQuiz: async (id: string): Promise<void> => {
    await api.delete(`/quizzes/${id}`);
  },

  // Add question to quiz
  addQuestionToQuiz: async (quizId: string, questionData: CreateQuestionRequest): Promise<Quiz> => {
    const response = await api.post(`/quizzes/${quizId}/questions`, questionData);
    return response.data.result;
  },

  // Update question in quiz
  updateQuestionInQuiz: async (quizId: string, questionId: string, questionData: UpdateQuestionRequest): Promise<Quiz> => {
    const response = await api.put(`/quizzes/${quizId}/questions/${questionId}`, questionData);
    return response.data.result;
  },

  // Remove question from quiz
  removeQuestionFromQuiz: async (quizId: string, questionId: string): Promise<Quiz> => {
    const response = await api.delete(`/quizzes/${quizId}/questions/${questionId}`);
    return response.data.result;
  },

  // Reorder questions in quiz
  reorderQuestions: async (quizId: string, questionOrders: { questionId: string; order: number }[]): Promise<void> => {
    await api.put(`/quizzes/${quizId}/reorder-questions`, { questionOrders });
  },
};

export default quizApi;
