interface AlertBannerProps {
  type: 'error' | 'success' | 'info';
  message: string;
  onClose?: () => void;
}

export function AlertBanner({ type, message, onClose }: AlertBannerProps) {
  if (!message) return null;

  return (
    <div className={`alert-banner alert-${type}`} role="alert">
      <span className="alert-icon" aria-hidden>
        {type === 'error' ? '!' : type === 'success' ? '✓' : 'i'}
      </span>
      <p className="alert-message">{message}</p>
      {onClose ? (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      ) : null}
    </div>
  );
}
