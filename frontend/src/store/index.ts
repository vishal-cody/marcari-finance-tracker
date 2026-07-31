import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/slice';
import transactionReducer from '../features/transactions/slice';
import categoryReducer from '../features/categories/slice';
import budgetReducer from '../features/budgets/slice';
import analyticsReducer from '../features/analytics/slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    transactions: transactionReducer,
    categories: categoryReducer,
    budgets: budgetReducer,
    analytics: analyticsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
