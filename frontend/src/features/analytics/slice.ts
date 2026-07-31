import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { analyticsApi } from './api';
import type {
  AnalyticsSummary,
  MonthlyIncomeExpense,
  CategoryBreakdown,
  WeeklySpending,
  MonthlyTrend,
} from './types';

interface AnalyticsState {
  summary: AnalyticsSummary | null;
  monthly: MonthlyIncomeExpense[];
  categories: CategoryBreakdown[];
  weekly: WeeklySpending[];
  trend: MonthlyTrend[];
  loading: boolean;
  error: string | null;
}

const initialState: AnalyticsState = {
  summary: null,
  monthly: [],
  categories: [],
  weekly: [],
  trend: [],
  loading: false,
  error: null,
};

export const fetchSummary = createAsyncThunk(
  'analytics/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      return await analyticsApi.getSummary();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch summary');
    }
  }
);

export const fetchMonthly = createAsyncThunk(
  'analytics/fetchMonthly',
  async (year: number, { rejectWithValue }) => {
    try {
      return await analyticsApi.getMonthly(year);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch monthly data');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'analytics/fetchCategories',
  async ({ month, year }: { month: number; year: number }, { rejectWithValue }) => {
    try {
      return await analyticsApi.getCategories(month, year);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch category data');
    }
  }
);

export const fetchWeekly = createAsyncThunk(
  'analytics/fetchWeekly',
  async (weeks: number = 8, { rejectWithValue }) => {
    try {
      return await analyticsApi.getWeekly(weeks);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch weekly data');
    }
  }
);

export const fetchTrend = createAsyncThunk(
  'analytics/fetchTrend',
  async (months: number = 12, { rejectWithValue }) => {
    try {
      return await analyticsApi.getTrend(months);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch trend data');
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Summary
    builder.addCase(fetchSummary.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchSummary.fulfilled, (state, action) => {
      state.loading = false;
      state.summary = action.payload;
    });
    builder.addCase(fetchSummary.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Monthly
    builder.addCase(fetchMonthly.fulfilled, (state, action) => {
      state.monthly = action.payload;
    });

    // Categories
    builder.addCase(fetchCategories.fulfilled, (state, action) => {
      state.categories = action.payload;
    });

    // Weekly
    builder.addCase(fetchWeekly.fulfilled, (state, action) => {
      state.weekly = action.payload;
    });

    // Trend
    builder.addCase(fetchTrend.fulfilled, (state, action) => {
      state.trend = action.payload;
    });
  },
});

export default analyticsSlice.reducer;
