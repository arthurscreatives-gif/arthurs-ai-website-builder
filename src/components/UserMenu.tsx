import { useEffect, useRef, useState } from 'react'
import { ChevronDown, CircleHelp, Settings, UserRound } from 'lucide-react'

export function UserMenu() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        className="avatar-button"
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="avatar">AR</span>
        <ChevronDown aria-hidden="true" size={12} />
      </button>
      {open && (
        <div className="header-dropdown account-menu" role="menu">
          <div className="account-summary">
            <strong>Arthur Rattray</strong>
            <span>Arthur’s Creatives</span>
          </div>
          <button type="button" role="menuitem" disabled>
            <UserRound aria-hidden="true" size={15} />
            Profile unavailable
          </button>
          <button type="button" role="menuitem" disabled>
            <Settings aria-hidden="true" size={15} />
            Settings unavailable
          </button>
          <button type="button" role="menuitem" disabled>
            <CircleHelp aria-hidden="true" size={15} />
            Help unavailable
          </button>
        </div>
      )}
    </div>
  )
}
