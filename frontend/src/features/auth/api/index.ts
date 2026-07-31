import axiosInstance from '../../../utils/axios';
import type { AuthResponse, LoginCredentials, RegisterData } from '../types';

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  },
  
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/register', data);
    return response.data;
  },
  
  getCurrentUser: async () => {
    const response = await axiosInstance.get('/me');
    return response.data;
  }
};
