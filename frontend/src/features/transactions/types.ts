import type { Category } from '../categories/types';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: number;
  user_id: number;
  type: TransactionType;
  amount: number;
  category_id: number;
  category: Category;
  description: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionData {
  type: TransactionType;
  amount: number;
  category_id: number;
  description: string;
  date: string;
}

export interface UpdateTransactionData {
  type?: TransactionType;
  amount?: number;
  category_id?: number;
  description?: string;
  date?: string;
}

export interface TransactionFilter {
  category_id?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
  sort_by?: 'amount' | 'date' | 'created_at';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
