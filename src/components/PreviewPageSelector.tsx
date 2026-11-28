import { ChevronDown } from 'lucide-react'
import type { WebsiteDocument } from '../types/preview'

export function PreviewPageSelector({
  document,
  activePage,
  onChange,
}: {
  document: WebsiteDocument
  activePage: string
  onChange: (page: string) => void
}) {
  const active =
    document.pages.find((page) => page.id === activePage) ??
    document.pages[0]

  return (
    <label className="preview-page-select">
      <span className="sr-only">Preview page</span>
      <select
        value={active.id}
        onChange={(event) => onChange(event.target.value)}
      >
        {document.pages.map((page) => (
          <option key={page.id} value={page.id}>
            {page.title}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" size={13} />
    </label>
  )
}
