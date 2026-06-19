import { PaginationMeta } from '../types/pagination';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ meta, onPageChange, disabled = false }: PaginationProps) {
  if (meta.total === 0) {
    return null;
  }

  const start = (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="pagination">
      <p className="pagination-info">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of <strong>{meta.total}</strong>
      </p>
      <div className="pagination-actions">
        <button
          type="button"
          className="secondary"
          disabled={disabled || !meta.hasPrevPage}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </button>
        <span className="pagination-page">
          Page {meta.page} of {meta.totalPages}
        </span>
        <button
          type="button"
          className="secondary"
          disabled={disabled || !meta.hasNextPage}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
