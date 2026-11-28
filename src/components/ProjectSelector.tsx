import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LayoutDashboard, Pencil } from 'lucide-react'
import { BrandMark } from './BrandMark'

type ProjectSelectorProps = {
  projectName: string
  onProjectNameChange: (name: string) => void
}

export function ProjectSelector({
  projectName,
  onProjectNameChange,
}: ProjectSelectorProps) {
  const [open, setOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [draftName, setDraftName] = useState(projectName)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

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

  useEffect(() => {
    if (renaming) inputRef.current?.select()
  }, [renaming])

  const submitRename = () => {
    onProjectNameChange(draftName)
    setRenaming(false)
    setOpen(false)
  }

  return (
    <div className="project-selector" ref={containerRef}>
      <a className="header-brand" href="/" aria-label="Arthur’s Creatives home">
        <BrandMark />
        <span className="header-brand-copy">
          <strong>Arthur’s Creatives</strong>
          <small>AI Website Builder</small>
        </span>
      </a>

      <div className="project-divider" aria-hidden="true" />

      <button
        className="project-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{projectName}</span>
        <ChevronDown aria-hidden="true" size={14} />
      </button>

      {open && (
        <div className="header-dropdown project-menu" role="menu">
          {renaming ? (
            <form
              className="rename-form"
              onSubmit={(event) => {
                event.preventDefault()
                submitRename()
              }}
            >
              <label htmlFor="project-name">Project name</label>
              <input
                ref={inputRef}
                id="project-name"
                name="projectName"
                value={draftName}
                autoComplete="off"
                onChange={(event) => setDraftName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setDraftName(projectName)
                    setRenaming(false)
                  }
                }}
              />
              <button type="submit">Save Name</button>
            </form>
          ) : (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => setRenaming(true)}
              >
                <Pencil aria-hidden="true" size={15} />
                Rename project
              </button>
              <a href="/" role="menuitem">
                <LayoutDashboard aria-hidden="true" size={15} />
                Return to dashboard
              </a>
            </>
          )}
        </div>
      )}
    </div>
  )
}
