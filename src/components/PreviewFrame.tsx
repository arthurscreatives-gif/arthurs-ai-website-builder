import { useEffect, useRef, useState } from 'react'
import type { PreviewDevice } from '../types/preview'

type PreviewFrameProps = {
  srcDoc: string
  device: PreviewDevice
  refreshKey: number
  onNavigate: (page: string) => void
}

const deviceWidths: Record<PreviewDevice, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 390,
}

export function PreviewFrame({
  srcDoc,
  device,
  refreshKey,
  onNavigate,
}: PreviewFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [scale, setScale] = useState(1)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      const height = entry.contentRect.height
      setContainerSize({ width, height })
      setScale(
        device === 'desktop'
          ? Math.min(1, Math.max(0.25, (width - 32) / deviceWidths.desktop))
          : Math.min(1, Math.max(0.25, (width - 32) / deviceWidths[device])),
      )
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [device])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event.source !== iframeRef.current?.contentWindow ||
        event.origin !== 'null'
      ) {
        return
      }
      if (
        typeof event.data === 'object' &&
        event.data !== null &&
        event.data.type === 'arthurs-preview:navigate' &&
        typeof event.data.page === 'string'
      ) {
        onNavigate(event.data.page)
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onNavigate])

  const referenceWidth = deviceWidths[device]
  const frameHeight =
    containerSize.height > 0 ? Math.max(320, containerSize.height - 32) : 620

  return (
    <div className={`preview-frame-stage ${device}`} ref={containerRef}>
      <div
        className="preview-scaled-frame"
        style={{
          width: referenceWidth,
          height: frameHeight,
          transform: `scale(${scale})`,
          marginLeft: Math.max(0, (containerSize.width - referenceWidth * scale) / 2),
        }}
      >
        <iframe
          key={`${refreshKey}-${device}`}
          ref={iframeRef}
          title="Sandboxed demonstration website preview"
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  )
}
