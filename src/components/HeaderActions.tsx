import { useEffect, useRef, useState } from 'react'
import {
  Download,
  Ellipsis,
  Redo2,
  Rocket,
  Save,
  Undo2,
} from 'lucide-react'

export function HeaderActions() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mobileOpen) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setMobileOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [mobileOpen])

  const actionItems = (
    <>
      <button
        className="header-icon-button"
        type="button"
        disabled
        aria-label="Undo unavailable"
        data-tooltip="Undo unavailable"
      >
        <Undo2 aria-hidden="true" size={17} />
      </button>
      <button
        className="header-icon-button"
        type="button"
        disabled
        aria-label="Redo unavailable"
        data-tooltip="Redo unavailable"
      >
        <Redo2 aria-hidden="true" size={17} />
      </button>
      <button
        className="header-save-button"
        type="button"
        aria-label="Save project name"
        onClick={() => {
          setSaved(true)
          window.setTimeout(() => setSaved(false), 1600)
        }}
      >
        <Save aria-hidden="true" size={16} />
        <span>{saved ? 'Saved' : 'Save'}</span>
      </button>
      <button
        className="header-icon-button"
        type="button"
        disabled
        aria-label="Download unavailable"
        data-tooltip="Download unavailable"
      >
        <Download aria-hidden="true" size={17} />
      </button>
      <button
        className="publish-button"
        type="button"
        disabled
        aria-label="Publish unavailable"
        data-tooltip="Publishing unavailable"
      >
        <Rocket aria-hidden="true" size={15} />
        <span>Publish</span>
      </button>
    </>
  )

  return (
    <div className="header-actions" ref={containerRef}>
      <div className="desktop-actions">{actionItems}</div>
      <button
        className="mobile-overflow"
        type="button"
        aria-haspopup="menu"
        aria-expanded={mobileOpen}
        aria-label="More header actions"
        onClick={() => setMobileOpen((current) => !current)}
      >
        <Ellipsis aria-hidden="true" size={20} />
      </button>
      {mobileOpen && (
        <div className="header-dropdown mobile-actions-menu" role="menu">
          {actionItems}
        </div>
      )}
    </div>
  )
}
