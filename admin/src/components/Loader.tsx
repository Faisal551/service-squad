interface LoaderProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Loader({ message, size = 'md' }: LoaderProps) {
  return (
    <div className={`loader loader--${size}`} role="status" aria-live="polite" aria-busy="true">
      <div className="loader-spinner" aria-hidden="true">
        <span className="loader-orbit loader-orbit--outer" />
        <span className="loader-orbit loader-orbit--inner" />
        <span className="loader-core" />
      </div>
      {message ? <p className="loader-message">{message}</p> : null}
      <span className="sr-only">{message ?? 'Loading'}</span>
    </div>
  );
}

export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="page-loader">
      <Loader message={message} size="lg" />
    </div>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="table-skeleton" aria-hidden="true">
      <div className="table-skeleton-head">
        {Array.from({ length: columns }).map((_, index) => (
          <div key={`head-${index}`} className="skeleton-block skeleton-block--sm" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="table-skeleton-row">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={`cell-${rowIndex}-${colIndex}`}
              className={`skeleton-block ${colIndex === 0 ? 'skeleton-block--lg' : 'skeleton-block--md'}`}
              style={{ animationDelay: `${(rowIndex * columns + colIndex) * 60}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="stats stats-skeleton" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="card stat-card stat-card-skeleton">
          <div
            className="skeleton-block skeleton-block--stat"
            style={{ animationDelay: `${index * 120}ms` }}
          />
          <div
            className="skeleton-block skeleton-block--label"
            style={{ animationDelay: `${index * 120 + 60}ms` }}
          />
        </div>
      ))}
    </div>
  );
}

export function ButtonSpinner() {
  return <span className="button-spinner" aria-hidden="true" />;
}
