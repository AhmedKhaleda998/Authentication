import axios, { AxiosInstance, AxiosError } from 'axios';
import { AuthResponse, SignupData, SigninData, User } from '../types/auth';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        // Only redirect on 401 for authenticated requests (not login/signup)
        if (error.response?.status === 401 && 
            !error.config?.url?.includes('/auth/signin') && 
            !error.config?.url?.includes('/auth/signup')) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_data');
          window.location.href = '/signin';
        }
        return Promise.reject(error);
      }
    );
  }

  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/signup', data);
    return response.data;
  }

  async signin(data: SigninData): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/signin', data);
    return response.data;
  }

  async getProfile(): Promise<{ message: string; user: User }> {
    const response = await this.api.get<{ message: string; user: User }>('/auth/profile');
    return response.data;
  }

  async logout(): Promise<{ message: string }> {
    const response = await this.api.post<{ message: string }>('/auth/logout');
    return response.data;
  }
}

export const apiService = new ApiService();