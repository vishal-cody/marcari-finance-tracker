import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Budget, BudgetSummary, CreateBudgetData, UpdateBudgetData } from './types';
import { budgetApi } from './api';

interface BudgetState {
  items: Budget[];
  summaries: BudgetSummary[];
  loading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  items: [],
  summaries: [],
  loading: false,
  error: null,
};

export const fetchBudgets = createAsyncThunk(
  'budgets/fetch',
  async ({ month, year }: { month: number; year: number }, { rejectWithValue }) => {
    try {
      return await budgetApi.list(month, year);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch budgets');
    }
  }
);

export const fetchBudgetSummaries = createAsyncThunk(
  'budgets/fetchSummaries',
  async ({ month, year }: { month: number; year: number }, { rejectWithValue }) => {
    try {
      return await budgetApi.summary(month, year);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch budget summaries');
    }
  }
);

export const createBudget = createAsyncThunk(
  'budgets/create',
  async (data: CreateBudgetData, { rejectWithValue }) => {
    try {
      return await budgetApi.create(data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create budget');
    }
  }
);

export const updateBudget = createAsyncThunk(
  'budgets/update',
  async ({ id, data }: { id: number; data: UpdateBudgetData }, { rejectWithValue }) => {
    try {
      return await budgetApi.update(id, data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update budget');
    }
  }
);

export const deleteBudget = createAsyncThunk(
  'budgets/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await budgetApi.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete budget');
    }
  }
);

const budgetSlice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchBudgets.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBudgets.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload || [];
    });
    builder.addCase(fetchBudgets.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchBudgetSummaries.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBudgetSummaries.fulfilled, (state, action) => {
      state.loading = false;
      state.summaries = action.payload || [];
    });
    builder.addCase(fetchBudgetSummaries.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(createBudget.fulfilled, (state, action) => {
      state.items.push(action.payload);
    });

    builder.addCase(updateBudget.fulfilled, (state, action) => {
      const idx = state.items.findIndex(b => b.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = action.payload;
      }
    });

    builder.addCase(deleteBudget.fulfilled, (state, action) => {
      state.items = state.items.filter(b => b.id !== action.payload);
      state.summaries = state.summaries.filter(s => s.id !== action.payload);
    });
  }
});

export default budgetSlice.reducer;
