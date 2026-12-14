export default function AsyncState({
  loading,
  error,
  onRetry,
  loadingText = "Loading content...",
}) {
  if (loading) {
    return (
      <div className="panel async-state" role="status" aria-live="polite">
        <p className="async-state__text">{loadingText}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel async-state async-state--error" role="alert">
        <p className="async-state__text">{error}</p>
        {onRetry && (
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onRetry}
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return null;
}
