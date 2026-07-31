import { useState, useEffect } from 'react';
import type { TransactionFilter } from '../types';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';

interface TransactionFiltersProps {
  filters: TransactionFilter;
  onChange: (filters: TransactionFilter) => void;
}

export const TransactionFilters = ({ filters, onChange }: TransactionFiltersProps) => {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [isExpanded, setIsExpanded] = useState(false);
  const { items: categories } = useSelector((state: RootState) => state.categories);

  const hasActiveFilters = filters.category_id || filters.date_from || filters.date_to || (filters.sort_by && filters.sort_by !== 'date');

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      onChange({ search: searchTerm });
    }, 400);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  return (
    <div className="card animate-fade-up" style={{ overflow: 'hidden' }} id="transaction-filters">
      {/* Search + toggle row */}
      <div className="flex items-center gap-3" style={{ padding: '12px 16px' }}>
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search style={{ width: 16, height: 16, color: 'var(--text-tertiary)' }} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input"
            style={{ paddingLeft: 36, paddingTop: 8, paddingBottom: 8, fontSize: '0.8125rem', background: 'var(--surface-2)', border: '1px solid transparent' }}
            placeholder="Search transactions..."
            id="filter-search"
          />
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="btn-ghost"
          style={{
            padding: '8px 12px',
            gap: 6,
            fontSize: '0.8125rem',
            fontWeight: 550,
            position: 'relative',
            color: hasActiveFilters ? 'var(--brand-600)' : 'var(--text-secondary)',
          }}
          id="filter-toggle"
        >
          <SlidersHorizontal style={{ width: 15, height: 15 }} />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span style={{
              position: 'absolute',
              top: 4,
              right: 4,
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--brand-500)',
            }} />
          )}
        </button>
      </div>

      {/* Expandable filter row */}
      {isExpanded && (
        <div
          className="animate-slide-down"
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
          }}
        >
          <div>
            <label className="label" style={{ fontSize: '0.6875rem' }}>Category</label>
            <select
              value={filters.category_id || ''}
              onChange={(e) => onChange({ category_id: e.target.value ? Number(e.target.value) : undefined })}
              className="select"
              style={{ padding: '7px 32px 7px 10px', fontSize: '0.8125rem' }}
              id="filter-category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" style={{ fontSize: '0.6875rem' }}>Sort by</label>
            <select
              value={filters.sort_by || 'date'}
              onChange={(e) => onChange({ sort_by: e.target.value as any })}
              className="select"
              style={{ padding: '7px 32px 7px 10px', fontSize: '0.8125rem' }}
              id="filter-sort-by"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="created_at">Date Added</option>
            </select>
          </div>

          <div>
            <label className="label" style={{ fontSize: '0.6875rem' }}>Order</label>
            <select
              value={filters.sort_order || 'desc'}
              onChange={(e) => onChange({ sort_order: e.target.value as any })}
              className="select"
              style={{ padding: '7px 32px 7px 10px', fontSize: '0.8125rem' }}
              id="filter-sort-order"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>

          <div>
            <label className="label" style={{ fontSize: '0.6875rem' }}>From</label>
            <input
              type="date"
              value={filters.date_from || ''}
              onChange={(e) => onChange({ date_from: e.target.value || undefined })}
              className="input"
              style={{ padding: '7px 10px', fontSize: '0.8125rem' }}
              id="filter-date-from"
            />
          </div>

          <div>
            <label className="label" style={{ fontSize: '0.6875rem' }}>To</label>
            <input
              type="date"
              value={filters.date_to || ''}
              onChange={(e) => onChange({ date_to: e.target.value || undefined })}
              className="input"
              style={{ padding: '7px 10px', fontSize: '0.8125rem' }}
              id="filter-date-to"
            />
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2" style={{ padding: '8px 16px 12px', borderTop: isExpanded ? 'none' : '1px solid var(--border-subtle)' }}>
          {filters.category_id && (
            <span className="badge badge-brand" style={{ cursor: 'pointer' }} onClick={() => onChange({ category_id: undefined })}>
              {categories.find(c => c.id === filters.category_id)?.name || 'Category'}
              <X style={{ width: 12, height: 12, marginLeft: 2 }} />
            </span>
          )}
          {filters.date_from && (
            <span className="badge badge-brand" style={{ cursor: 'pointer' }} onClick={() => onChange({ date_from: undefined })}>
              From: {filters.date_from}
              <X style={{ width: 12, height: 12, marginLeft: 2 }} />
            </span>
          )}
          {filters.date_to && (
            <span className="badge badge-brand" style={{ cursor: 'pointer' }} onClick={() => onChange({ date_to: undefined })}>
              To: {filters.date_to}
              <X style={{ width: 12, height: 12, marginLeft: 2 }} />
            </span>
          )}
        </div>
      )}
    </div>
  );
};
