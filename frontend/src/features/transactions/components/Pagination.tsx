import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <div
      className="flex items-center justify-between animate-fade-in"
      style={{ padding: '12px 0' }}
      id="pagination"
    >
      <p className="text-caption" style={{ color: 'var(--text-tertiary)' }}>
        Page <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{currentPage}</span> of{' '}
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{totalPages}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="btn-ghost"
          style={{
            padding: '6px 8px',
            borderRadius: 'var(--radius-sm)',
            opacity: currentPage === 1 ? 0.4 : 1,
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          }}
          id="pagination-prev"
        >
          <ChevronLeft style={{ width: 16, height: 16 }} />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter(page => {
            // Show first, last, current, and neighbors
            if (page === 1 || page === totalPages) return true;
            if (Math.abs(page - currentPage) <= 1) return true;
            return false;
          })
          .reduce((acc: (number | 'ellipsis')[], page, idx, arr) => {
            if (idx > 0 && page - (arr[idx - 1] as number) > 1) {
              acc.push('ellipsis');
            }
            acc.push(page);
            return acc;
          }, [])
          .map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`ellipsis-${idx}`} className="text-caption" style={{ padding: '0 4px', color: 'var(--text-tertiary)' }}>…</span>
            ) : (
              <button
                key={item}
                onClick={() => onPageChange(item as number)}
                style={{
                  minWidth: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8125rem',
                  fontWeight: item === currentPage ? 600 : 500,
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all var(--duration-fast) ease',
                  background: item === currentPage ? 'var(--brand-500)' : 'transparent',
                  color: item === currentPage ? 'white' : 'var(--text-secondary)',
                }}
                onMouseEnter={(e) => {
                  if (item !== currentPage) (e.currentTarget as HTMLElement).style.background = 'var(--surface-2)';
                }}
                onMouseLeave={(e) => {
                  if (item !== currentPage) (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
                id={`pagination-page-${item}`}
              >
                {item}
              </button>
            )
          )}

        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="btn-ghost"
          style={{
            padding: '6px 8px',
            borderRadius: 'var(--radius-sm)',
            opacity: currentPage === totalPages ? 0.4 : 1,
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          }}
          id="pagination-next"
        >
          <ChevronRight style={{ width: 16, height: 16 }} />
        </button>
      </div>
    </div>
  );
};
