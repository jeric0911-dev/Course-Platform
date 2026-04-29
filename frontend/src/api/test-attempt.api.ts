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

export interface QuizAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect: boolean;
  points: number;
}

export interface TestAttempt {
  id: string;
  userId: string;
  quizId: string;
  lessonId: string;
  courseId: string;
  attemptNumber: number;
  answers: QuizAnswer[];
  score: number;
  percentage: number;
  passed: boolean;
  timeSpent: number;
  startedAt: string;
  submittedAt?: string;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED';
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StartTestRequest {
  quizId: string;
  lessonId: string;
  courseId: string;
}

export interface SubmitTestRequest {
  attemptId: string;
  answers: QuizAnswer[];
  timeSpent: number;
}

export interface TestResult {
  attempt: TestAttempt;
  quiz: {
    id: string;
    title: string;
    description: string;
    questions: Array<{
      id: string;
      question: string;
      type: string;
      options?: string[];
      correctAnswer: string | string[];
      explanation?: string;
      points: number;
      order: number;
    }>;
    timeLimit: number;
    passingScore: number;
  };
  detailedResults: Array<{
    questionId: string;
    question: string;
    type: string;
    userAnswer: string | string[];
    correctAnswer: string | string[];
    isCorrect: boolean;
    points: number;
    maxPoints: number;
    explanation?: string;
  }>;
}

export const testAttemptApi = {
  // Start a test attempt
  startTest: async (request: StartTestRequest): Promise<TestAttempt> => {
    const response = await api.post('/quizzes/start', request);
    return response.data.result;
  },

  // Submit test answers
  submitTest: async (request: SubmitTestRequest): Promise<TestAttempt> => {
    const response = await api.put('/quizzes/submit', {
      attemptId: request.attemptId,
      answers: request.answers,
      timeSpent: request.timeSpent
    });
    return response.data.result;
  },

  // Get test attempt details
  getTestAttempt: async (attemptId: string): Promise<TestAttempt> => {
    const response = await api.get(`/quizzes/attempts/${attemptId}`);
    return response.data.result;
  },

  // Get test results with detailed analysis
  getTestResults: async (attemptId: string): Promise<TestResult> => {
    const response = await api.get(`/quizzes/attempts/${attemptId}/results`);
    return response.data.result;
  },

  // Get user's test attempts for a quiz
  getUserTestAttempts: async (quizId: string, courseId: string): Promise<TestAttempt[]> => {
    console.log('🔍 Test Attempt API - Getting attempts for quiz:', quizId, 'course:', courseId);
    const response = await api.get(`/quizzes/attempts?quizId=${quizId}&courseId=${courseId}`);
    console.log('🔍 Test Attempt API - Response:', response.data);
    return response.data.result;
  },

  // Get best test attempt for a quiz
  getBestTestAttempt: async (quizId: string): Promise<TestAttempt | null> => {
    try {
      const response = await api.get(`/quizzes/${quizId}/best-attempt`);
      return response.data.result;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
};
