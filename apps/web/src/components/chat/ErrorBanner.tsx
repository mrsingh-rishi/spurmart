interface ErrorBannerProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="error-banner">
      <span className="error-dot" />
      <div className="error-body">
        <div className="error-title">
          {message ?? "Sorry, I'm having trouble responding right now."}
        </div>
        <div className="error-sub">Please try again in a moment.</div>
      </div>
      {onRetry && (
        <button className="btn btn-ghost btn-tiny" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
