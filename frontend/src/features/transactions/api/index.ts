import axiosInstance from '../../../utils/axios';
import type {
  Transaction,
  CreateTransactionData,
  UpdateTransactionData,
  TransactionFilter,
  PaginatedResponse,
} from '../types';

export const transactionApi = {
  list: async (filters: TransactionFilter = {}): Promise<PaginatedResponse<Transaction>> => {
    const params = new URLSearchParams();
    if (filters.category_id) params.append('category_id', filters.category_id.toString());
    if (filters.date_from) params.append('date_from', filters.date_from);
    if (filters.date_to) params.append('date_to', filters.date_to);
    if (filters.search) params.append('search', filters.search);
    if (filters.sort_by) params.append('sort_by', filters.sort_by);
    if (filters.sort_order) params.append('sort_order', filters.sort_order);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await axiosInstance.get(`/transactions?${params.toString()}`);
    return response.data;
  },

  create: async (data: CreateTransactionData): Promise<Transaction> => {
    const response = await axiosInstance.post('/transactions', data);
    return response.data;
  },

  update: async (id: number, data: UpdateTransactionData): Promise<Transaction> => {
    const response = await axiosInstance.put(`/transactions/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/transactions/${id}`);
  },

  getById: async (id: number): Promise<Transaction> => {
    const response = await axiosInstance.get(`/transactions/${id}`);
    return response.data;
  },
};
