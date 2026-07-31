import type { Category } from '../categories/types';

export interface Budget {
  id: number;
  user_id: number;
  category_id: number;
  category: Category;
  amount: number;
  month: number;
  year: number;
  alert_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface BudgetSummary extends Budget {
  spent_amount: number;
  remaining_amount: number;
}

export interface CreateBudgetData {
  category_id: number;
  amount: number;
  month: number;
  year: number;
  alert_threshold?: number;
}

export interface UpdateBudgetData {
  amount?: number;
  alert_threshold?: number;
}
