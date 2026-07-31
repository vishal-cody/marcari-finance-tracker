export interface AnalyticsSummary {
  total_income: number;
  total_expense: number;
  balance: number;
  savings_rate: number;
}

export interface MonthlyIncomeExpense {
  month: number;
  year: number;
  income: number;
  expense: number;
}

export interface CategoryBreakdown {
  category_id: number;
  category_name: string;
  category_color: string;
  total: number;
}

export interface WeeklySpending {
  week_start: string;
  total: number;
}

export interface MonthlyTrend {
  month: number;
  year: number;
  income: number;
  expense: number;
}
