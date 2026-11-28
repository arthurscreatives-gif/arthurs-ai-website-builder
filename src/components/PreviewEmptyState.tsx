import { LayoutTemplate } from 'lucide-react'

export function PreviewEmptyState() {
  return (
    <div className="preview-empty-state">
      <span className="preview-empty-icon" aria-hidden="true">
        <LayoutTemplate size={22} />
      </span>
      <h2>No website created</h2>
      <p>
        Send a business, store, or portfolio prompt to the demonstration assistant.
      </p>
    </div>
  )
}
