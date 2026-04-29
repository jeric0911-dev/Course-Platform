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

// Course interfaces
export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  duration: number;
  thumbnail?: string;
  isPublished: boolean;
  isActive: boolean;
  tags: string[];
  prerequisites: string[];
  learningObjectives: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCourseRequest {
  title: string;
  description: string;
  instructor: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  duration: number;
  tags: string[];
  prerequisites: string[];
  learningObjectives: string[];
  thumbnail?: File;
}

export interface UpdateCourseRequest {
  title?: string;
  description?: string;
  instructor?: string;
  category?: string;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  duration?: number;
  tags?: string[];
  prerequisites?: string[];
  learningObjectives?: string[];
  isPublished?: boolean;
  isActive?: boolean;
  thumbnail?: File;
}

export interface CourseFilters {
  category?: string;
  level?: string;
  isPublished?: boolean;
  instructor?: string;
}

// Course API functions
export const courseApi = {
  // Get all courses (admin only)
  getCourses: async (filters?: CourseFilters): Promise<Course[]> => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.level) params.append('level', filters.level);
    if (filters?.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
    if (filters?.instructor) params.append('instructor', filters.instructor);

    const response = await api.get(`/courses?${params.toString()}`);
    return response.data.result;
  },

  // Get published courses (public)
  getPublishedCourses: async (): Promise<Course[]> => {
    const response = await api.get('/courses/published');
    return response.data.result;
  },

  // Get course by ID
  getCourseById: async (id: string): Promise<Course> => {
    const response = await api.get(`/courses/${id}`);
    return response.data.result;
  },

  // Create course
  createCourse: async (courseData: CreateCourseRequest): Promise<Course> => {
    const formData = new FormData();
    formData.append('title', courseData.title);
    formData.append('description', courseData.description);
    formData.append('instructor', courseData.instructor);
    formData.append('category', courseData.category);
    formData.append('level', courseData.level);
    formData.append('duration', courseData.duration.toString());

    // Handle array fields - send as JSON strings
    formData.append('tags', JSON.stringify(courseData.tags));
    formData.append('prerequisites', JSON.stringify(courseData.prerequisites));
    formData.append('learningObjectives', JSON.stringify(courseData.learningObjectives));

    if (courseData.thumbnail) {
      formData.append('thumbnail', courseData.thumbnail);
    }

    console.log('Sending course data:', {
      title: courseData.title,
      description: courseData.description,
      instructor: courseData.instructor,
      category: courseData.category,
      level: courseData.level,
      duration: courseData.duration,
      tags: courseData.tags,
      prerequisites: courseData.prerequisites,
      learningObjectives: courseData.learningObjectives,
      hasThumbnail: !!courseData.thumbnail
    });

    const response = await api.post('/courses', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Update course
  updateCourse: async (id: string, courseData: UpdateCourseRequest): Promise<Course> => {
    const formData = new FormData();

    if (courseData.title) formData.append('title', courseData.title);
    if (courseData.description) formData.append('description', courseData.description);
    if (courseData.instructor) formData.append('instructor', courseData.instructor);
    if (courseData.category) formData.append('category', courseData.category);
    if (courseData.level) formData.append('level', courseData.level);
    if (courseData.duration !== undefined) formData.append('duration', courseData.duration.toString());
    if (courseData.tags) formData.append('tags', JSON.stringify(courseData.tags));
    if (courseData.prerequisites) formData.append('prerequisites', JSON.stringify(courseData.prerequisites));
    if (courseData.learningObjectives) formData.append('learningObjectives', JSON.stringify(courseData.learningObjectives));
    if (courseData.isPublished !== undefined) formData.append('isPublished', courseData.isPublished.toString());
    if (courseData.isActive !== undefined) formData.append('isActive', courseData.isActive.toString());

    if (courseData.thumbnail) {
      formData.append('thumbnail', courseData.thumbnail);
    }

    const response = await api.put(`/courses/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Delete course
  deleteCourse: async (id: string): Promise<void> => {
    await api.delete(`/courses/${id}`);
  },

  // Search courses
  searchCourses: async (query: string, filters?: CourseFilters): Promise<Course[]> => {
    const params = new URLSearchParams();
    params.append('q', query);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.level) params.append('level', filters.level);
    if (filters?.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());

    const response = await api.get(`/courses/search?${params.toString()}`);
    return response.data.result;
  },

  // Get courses by instructor
  getCoursesByInstructor: async (instructor: string): Promise<Course[]> => {
    const response = await api.get(`/instructors/${instructor}/courses`);
    return response.data.result;
  },

  // Upload course image
  uploadCourseImage: async (imageFile: File): Promise<{ imageUrl: string }> => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await api.post('/courses/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.result;
  },

  // Get user's enrolled courses with progress
  getUserEnrolledCourses: async (): Promise<any[]> => {
    const response = await api.get('/courses/user/enrolled');
    return response.data.result;
  },
};

export default courseApi;
