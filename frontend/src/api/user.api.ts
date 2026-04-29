import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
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
      window.location.href = '/auth/jwt/login';
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface AssignRoleRequest {
  id: string;
  role: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// User API functions
export const userApi = {
  // Get all users
  getUsers: async (): Promise<User[]> => {
    const response = await api.get('/auth/get-users');
    console.log(response.data);
    return response.data.result.users;
  },

  // Create new user
  createUser: async (userData: CreateUserRequest): Promise<ApiResponse<{ user_id: string; email: string }>> => {
    const response = await api.post('/auth/register', { user: userData });
    return response.data;
  },

  // Assign role to user
  assignRole: async (roleData: AssignRoleRequest): Promise<ApiResponse<{ id: string; role: string }>> => {
    const response = await api.put('/auth/assign-role', { user: roleData });
    return response.data;
  },
};

export default userApi;
