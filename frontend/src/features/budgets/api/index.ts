import axiosInstance from '../../../utils/axios';
import type { Budget, BudgetSummary, CreateBudgetData, UpdateBudgetData } from './types';

export const budgetApi = {
  list: async (month: number, year: number): Promise<Budget[]> => {
    const response = await axiosInstance.get(`/budgets?month=${month}&year=${year}`);
    return response.data;
  },

  summary: async (month: number, year: number): Promise<BudgetSummary[]> => {
    const response = await axiosInstance.get(`/budgets/summary?month=${month}&year=${year}`);
    return response.data;
  },

  create: async (data: CreateBudgetData): Promise<Budget> => {
    const response = await axiosInstance.post('/budgets', data);
    return response.data;
  },

  update: async (id: number, data: UpdateBudgetData): Promise<Budget> => {
    const response = await axiosInstance.put(`/budgets/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/budgets/${id}`);
  }
};
