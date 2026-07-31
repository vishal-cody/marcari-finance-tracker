import axiosInstance from '../../../utils/axios';
import type {
  AnalyticsSummary,
  MonthlyIncomeExpense,
  CategoryBreakdown,
  WeeklySpending,
  MonthlyTrend,
} from '../types';

export const analyticsApi = {
  getSummary: async (): Promise<AnalyticsSummary> => {
    const response = await axiosInstance.get('/analytics/summary');
    return response.data;
  },

  getMonthly: async (year: number): Promise<MonthlyIncomeExpense[]> => {
    const response = await axiosInstance.get(`/analytics/monthly?year=${year}`);
    return response.data;
  },

  getCategories: async (month: number, year: number): Promise<CategoryBreakdown[]> => {
    const response = await axiosInstance.get(`/analytics/categories?month=${month}&year=${year}`);
    return response.data;
  },

  getWeekly: async (weeks: number = 8): Promise<WeeklySpending[]> => {
    const response = await axiosInstance.get(`/analytics/weekly?weeks=${weeks}`);
    return response.data;
  },

  getTrend: async (months: number = 12): Promise<MonthlyTrend[]> => {
    const response = await axiosInstance.get(`/analytics/trend?months=${months}`);
    return response.data;
  },
};
