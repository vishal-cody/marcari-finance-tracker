import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Transaction, CreateTransactionData } from '../types';
import { Loader2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import { createCategory } from '../../categories/slice';
import { useState } from 'react';

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.preprocess((val) => Number(val), z.number().positive('Amount must be positive')),
  category_id: z.preprocess((val) => Number(val), z.number().positive('Category is required')),
  description: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  onSubmit: (data: CreateTransactionData) => Promise<void>;
  initialData?: Transaction;
  loading?: boolean;
  onCancel?: () => void;
}

export const TransactionForm = ({ onSubmit, initialData, loading, onCancel }: TransactionFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: categories } = useSelector((state: RootState) => state.categories);
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: initialData ? {
      type: initialData.type,
      amount: initialData.amount,
      category_id: initialData.category_id,
      description: initialData.description || '',
      date: initialData.date.split('T')[0],
    } : {
      type: 'expense',
      amount: undefined,
      category_id: undefined,
      description: '',
      date: new Date().toISOString().split('T')[0],
    }
  });

  const currentType = watch('type');

  const handleFormSubmit = async (data: TransactionFormValues) => {
    await onSubmit({
      type: data.type,
      amount: data.amount,
      category_id: data.category_id,
      description: data.description || '',
      date: data.date,
    });
  };

  const handleCreateCustomCategory = async () => {
    if (!customName.trim()) return;
    setIsCreatingCategory(true);
    try {
      const res = await dispatch(createCategory({ name: customName.trim(), color: '#6366f1' })).unwrap();
      setValue('category_id', res.id, { shouldValidate: true });
      setIsAddingCustom(false);
      setCustomName('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreatingCategory(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" id="transaction-form">
      {/* Segmented type control */}
      <div>
        <label className="label">Type</label>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 4,
            padding: 4,
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-2)',
          }}
        >
          {(['expense', 'income'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setValue('type', type)}
              style={{
                padding: '8px 16px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                borderRadius: 'calc(var(--radius-md) - 2px)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all var(--duration-fast) var(--ease-out)',
                background: currentType === type
                  ? type === 'expense' ? 'var(--danger-500)' : 'var(--success-500)'
                  : 'transparent',
                color: currentType === type ? 'white' : 'var(--text-tertiary)',
                boxShadow: currentType === type ? 'var(--shadow-sm)' : 'none',
              }}
              id={`tx-type-${type}`}
            >
              {type === 'expense' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>
        {errors.type && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.type.message}</p>}
      </div>

      {/* Amount */}
      <div>
        <label className="label" htmlFor="tx-amount">Amount</label>
        <div className="relative">
          <span
            className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm"
            style={{ color: 'var(--text-tertiary)', fontWeight: 500, pointerEvents: 'none' }}
          >
            $
          </span>
          <input
            type="number"
            step="0.01"
            {...register('amount')}
            className="input tabular-nums"
            style={{ paddingLeft: 28 }}
            placeholder="0.00"
            id="tx-amount"
          />
        </div>
        {errors.amount && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.amount.message}</p>}
      </div>

      {/* Category */}
      <div>
        <label className="label" htmlFor="tx-category">Category</label>
        <select
          {...register('category_id')}
          onChange={(e) => {
            if (e.target.value === 'custom') {
              setIsAddingCustom(true);
              setValue('category_id', 0);
            } else {
              setIsAddingCustom(false);
              setValue('category_id', Number(e.target.value), { shouldValidate: true });
            }
          }}
          className="select"
          id="tx-category"
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
          <option value="custom">+ Create new category…</option>
        </select>
        
        {isAddingCustom && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="New category name"
              className="input"
              style={{ fontSize: '0.8125rem' }}
              id="tx-new-category-name"
            />
            <button
              type="button"
              onClick={handleCreateCustomCategory}
              disabled={!customName.trim() || isCreatingCategory}
              className="btn-primary"
              style={{ padding: '8px 14px', whiteSpace: 'nowrap', fontSize: '0.8125rem' }}
              id="tx-create-category"
            >
              {isCreatingCategory ? <Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> : 'Add'}
            </button>
          </div>
        )}
        
        {errors.category_id && !isAddingCustom && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.category_id.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label" htmlFor="tx-description">Description</label>
        <textarea
          {...register('description')}
          rows={2}
          className="input"
          style={{ resize: 'vertical', minHeight: 60 }}
          placeholder="What was this for?"
          id="tx-description"
        />
        {errors.description && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.description.message}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="label" htmlFor="tx-date">Date</label>
        <input
          type="date"
          {...register('date')}
          className="input"
          id="tx-date"
        />
        {errors.date && <p className="mt-1.5 text-sm" style={{ color: 'var(--danger-500)' }}>{errors.date.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2" style={{ paddingTop: 'var(--space-2)' }}>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
            id="tx-cancel"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          id="tx-submit"
        >
          {loading ? <Loader2 className="animate-spin" style={{ width: 18, height: 18 }} /> : initialData ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};
