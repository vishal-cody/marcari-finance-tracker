import type { Transaction } from '../types';
import { Trash2, Pencil, ArrowUpRight, ArrowDownRight, Receipt } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  loading: boolean;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: number) => void;
}

export const TransactionList = ({ transactions, loading, onEdit, onDelete }: TransactionListProps) => {
  if (loading) {
    return (
      <div className="card" style={{ overflow: 'hidden' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="flex items-center gap-4 p-4" style={{ borderBottom: n < 5 ? '1px solid var(--border-subtle)' : 'none' }}>
            <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', flexShrink: 0 }} />
            <div className="flex-1 space-y-2">
              <div className="skeleton" style={{ height: 14, width: '40%', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: 12, width: '25%', borderRadius: 4 }} />
            </div>
            <div className="skeleton" style={{ height: 16, width: 72, borderRadius: 4 }} />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="card animate-fade-up" style={{ padding: 'var(--space-12) var(--space-8)', textAlign: 'center' }}>
        <div style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius-lg)',
          background: 'var(--surface-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto var(--space-4)',
        }}>
          <Receipt style={{ width: 24, height: 24, color: 'var(--text-tertiary)' }} />
        </div>
        <p className="text-subheading" style={{ color: 'var(--text-primary)', marginBottom: 4 }}>No transactions yet</p>
        <p className="text-body" style={{ color: 'var(--text-tertiary)', maxWidth: 280, margin: '0 auto' }}>
          Start tracking your spending by adding your first transaction above.
        </p>
      </div>
    );
  }

  return (
    <div className="card stagger-children" style={{ overflow: 'hidden' }} id="transaction-list">
      {transactions.map((tx, idx) => (
        <div
          key={tx.id}
          className="group flex items-center gap-4"
          style={{
            padding: '14px 20px',
            borderBottom: idx < transactions.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            transition: 'background var(--duration-fast) ease',
            cursor: 'default',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--surface-2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
          }}
        >
          {/* Type indicator */}
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              background: tx.type === 'income' ? 'var(--success-50)' : 'var(--danger-50)',
            }}
          >
            {tx.type === 'income' ? (
              <ArrowUpRight style={{ width: 18, height: 18, color: 'var(--success-600)' }} />
            ) : (
              <ArrowDownRight style={{ width: 18, height: 18, color: 'var(--danger-500)' }} />
            )}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <p className="text-subheading truncate" style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>
              {tx.description || tx.category?.name || 'Untitled'}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-caption" style={{ color: 'var(--text-tertiary)' }}>
                {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              {tx.category && (
                <>
                  <span style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>•</span>
                  <span
                    className="badge"
                    style={{
                      background: `${tx.category.color || '#6366f1'}14`,
                      color: tx.category.color || '#6366f1',
                      border: `1px solid ${tx.category.color || '#6366f1'}25`,
                      fontSize: '0.6875rem',
                      padding: '1px 8px',
                    }}
                  >
                    {tx.category.name}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Amount */}
          <span
            className="tabular-nums text-subheading"
            style={{
              color: tx.type === 'income' ? 'var(--success-600)' : 'var(--danger-500)',
              fontSize: '0.875rem',
              whiteSpace: 'nowrap',
            }}
          >
            {tx.type === 'income' ? '+' : '−'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ marginLeft: 4 }}>
            <button
              onClick={() => onEdit(tx)}
              className="btn-ghost"
              style={{ padding: 6, borderRadius: 'var(--radius-sm)' }}
              title="Edit"
              id={`edit-tx-${tx.id}`}
            >
              <Pencil style={{ width: 15, height: 15, color: 'var(--text-tertiary)' }} />
            </button>
            <button
              onClick={() => onDelete(tx.id)}
              className="btn-ghost"
              style={{ padding: 6, borderRadius: 'var(--radius-sm)' }}
              title="Delete"
              id={`delete-tx-${tx.id}`}
            >
              <Trash2 style={{ width: 15, height: 15, color: 'var(--text-tertiary)' }} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
