import { RotateCcw } from 'lucide-react'

export function PreviewErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="preview-empty-state preview-error-state" role="alert">
      <span className="preview-empty-icon" aria-hidden="true">!</span>
      <h2>Preview unavailable</h2>
      <p>{message}</p>
      <button type="button" onClick={onRetry}>
        <RotateCcw aria-hidden="true" size={14} />
        Try again
      </button>
    </div>
  )
}
