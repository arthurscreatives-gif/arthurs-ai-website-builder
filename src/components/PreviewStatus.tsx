import { AlertTriangle, CheckCircle2, LoaderCircle } from 'lucide-react'
import type { PreviewStatus as PreviewStatusType } from '../types/preview'

export function PreviewStatus({
  status,
}: {
  status: PreviewStatusType
}) {
  const loading = ['loading', 'preparing', 'refreshing'].includes(status)
  const ready = status === 'ready'
  const error = ['error', 'unavailable'].includes(status)
  const label =
    status === 'no-website'
      ? 'No website'
      : status === 'loading'
        ? 'Loading website'
        : status === 'preparing'
          ? 'Preparing preview'
          : status === 'refreshing'
            ? 'Refreshing'
            : status === 'ready'
              ? 'Preview ready'
              : status === 'error'
                ? 'Preview error'
                : 'Preview unavailable'

  return (
    <span className={error ? 'preview-status error' : 'preview-status'}>
      {loading ? (
        <LoaderCircle className="preview-status-spinner" aria-hidden="true" size={12} />
      ) : ready ? (
        <CheckCircle2 aria-hidden="true" size={12} />
      ) : error ? (
        <AlertTriangle aria-hidden="true" size={12} />
      ) : (
        <span className="preview-status-dot" aria-hidden="true" />
      )}
      {label}
    </span>
  )
}
