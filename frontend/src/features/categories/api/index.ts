import axiosInstance from '../../../utils/axios';
import type { Category, CreateCategoryData, UpdateCategoryData } from './types';

export const categoryApi = {
  list: async (): Promise<Category[]> => {
    const response = await axiosInstance.get('/categories');
    return response.data;
  },

  create: async (data: CreateCategoryData): Promise<Category> => {
    const response = await axiosInstance.post('/categories', data);
    return response.data;
  },

  update: async (id: number, data: UpdateCategoryData): Promise<Category> => {
    const response = await axiosInstance.put(`/categories/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/categories/${id}`);
  }
};
