import type { ReactNode, RefObject } from 'react'

export function FullscreenPreview({
  children,
  fullscreenRef,
}: {
  children: ReactNode
  fullscreenRef: RefObject<HTMLDivElement | null>
}) {
  return (
    <div className="fullscreen-preview" ref={fullscreenRef}>
      {children}
    </div>
  )
}
