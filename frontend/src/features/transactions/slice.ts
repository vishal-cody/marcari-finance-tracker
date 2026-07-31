import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type {
  Transaction,
  TransactionFilter,
  CreateTransactionData,
  UpdateTransactionData,
} from './types';
import { transactionApi } from './api';

interface TransactionState {
  items: Transaction[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  filters: TransactionFilter;
  loading: boolean;
  error: string | null;
}

const initialState: TransactionState = {
  items: [],
  total: 0,
  page: 1,
  totalPages: 0,
  limit: 10,
  filters: {
    sort_by: 'date',
    sort_order: 'desc',
    page: 1,
    limit: 10,
  },
  loading: false,
  error: null,
};

export const fetchTransactions = createAsyncThunk(
  'transactions/fetch',
  async (filters: TransactionFilter, { rejectWithValue }) => {
    try {
      return await transactionApi.list(filters);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch transactions');
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data: CreateTransactionData, { rejectWithValue }) => {
    try {
      return await transactionApi.create(data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create transaction');
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({ id, data }: { id: number; data: UpdateTransactionData }, { rejectWithValue }) => {
    try {
      return await transactionApi.update(id, data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await transactionApi.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete transaction');
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<TransactionFilter>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
    // Optimistic: remove item immediately
    optimisticDelete: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      state.total -= 1;
    },
    // Optimistic: add item immediately
    optimisticAdd: (state, action: PayloadAction<Transaction>) => {
      state.items.unshift(action.payload);
      state.total += 1;
    },
    // Optimistic: update item immediately
    optimisticUpdate: (state, action: PayloadAction<Transaction>) => {
      const idx = state.items.findIndex((item) => item.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch
    builder.addCase(fetchTransactions.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchTransactions.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload.data || [];
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.totalPages = action.payload.total_pages;
      state.limit = action.payload.limit;
    });
    builder.addCase(fetchTransactions.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create
    builder.addCase(createTransaction.fulfilled, (state, action) => {
      state.items.unshift(action.payload);
      state.total += 1;
    });
    builder.addCase(createTransaction.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    // Update
    builder.addCase(updateTransaction.fulfilled, (state, action) => {
      const idx = state.items.findIndex((item) => item.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = action.payload;
      }
    });
    builder.addCase(updateTransaction.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    // Delete
    builder.addCase(deleteTransaction.fulfilled, (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      state.total -= 1;
    });
    builder.addCase(deleteTransaction.rejected, (state, action) => {
      state.error = action.payload as string;
    });
  },
});

export const { setFilters, clearError, optimisticDelete, optimisticAdd, optimisticUpdate } =
  transactionSlice.actions;
export default transactionSlice.reducer;
