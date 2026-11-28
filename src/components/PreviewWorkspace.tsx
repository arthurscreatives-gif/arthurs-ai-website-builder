import { useEffect, useRef, useState } from 'react'
import type {
  PreviewDevice,
  PreviewState,
} from '../types/preview'
import { renderDemoWebsite } from '../services/demoWebsites'
import { PreviewToolbar } from './PreviewToolbar'
import { PreviewFrame } from './PreviewFrame'
import { PreviewEmptyState } from './PreviewEmptyState'
import { PreviewErrorState } from './PreviewErrorState'
import { FullscreenPreview } from './FullscreenPreview'
import { PreviewStatus } from './PreviewStatus'

type PreviewWorkspaceProps = {
  preview: PreviewState
  onPreviewChange: (update: PreviewState | ((current: PreviewState) => PreviewState)) => void
  projectName: string
}

export function PreviewWorkspace({
  preview,
  onPreviewChange,
  projectName,
}: PreviewWorkspaceProps) {
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const handleFullscreen = () =>
      setFullscreen(document.fullscreenElement === fullscreenRef.current)
    document.addEventListener('fullscreenchange', handleFullscreen)
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreen)
  }, [])

  useEffect(() => {
    const key = `arthurs-preview:${projectName}`
    localStorage.setItem(key, JSON.stringify(preview))
  }, [preview, projectName])

  const changeDevice = (device: PreviewDevice) => {
    onPreviewChange((current) => ({ ...current, device }))
  }

  const changePage = (page: string) => {
    onPreviewChange((current) => ({
      ...current,
      activePage: page,
      status: current.document ? 'ready' : current.status,
    }))
  }

  const refreshPreview = () => {
    if (!preview.document) return
    onPreviewChange((current) => ({ ...current, status: 'refreshing' }))
    window.setTimeout(() => {
      setRefreshKey((current) => current + 1)
      onPreviewChange((current) => ({ ...current, status: 'ready' }))
    }, 650)
  }

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await fullscreenRef.current?.requestFullscreen()
    }
  }

  const retryPreview = () => {
    onPreviewChange((current) => ({
      ...current,
      status: current.document ? 'ready' : 'no-website',
      errorMessage: undefined,
    }))
  }

  const srcDoc =
    preview.document
      ? renderDemoWebsite(preview.document, preview.activePage)
      : ''

  return (
    <FullscreenPreview fullscreenRef={fullscreenRef}>
      <section className="preview-workspace" aria-label="Website preview workspace">
        <PreviewToolbar
          preview={preview}
          document={preview.document}
          activePage={preview.activePage}
          fullscreen={fullscreen}
          onDeviceChange={changeDevice}
          onPageChange={changePage}
          onRefresh={refreshPreview}
          onFullscreen={toggleFullscreen}
        />
        <div className="preview-canvas">
          {!preview.document &&
          preview.status === 'no-website' ? (
            <PreviewEmptyState />
          ) : ['error', 'unavailable'].includes(preview.status) ? (
            <PreviewErrorState
              message={
                preview.errorMessage ??
                'The demonstration preview could not be prepared.'
              }
              onRetry={retryPreview}
            />
          ) : ['loading', 'preparing', 'refreshing'].includes(preview.status) ? (
            <div className="preview-loading-state" role="status">
              <div className="preview-loading-mark" />
              <PreviewStatus status={preview.status} />
            </div>
          ) : preview.document ? (
            <PreviewFrame
              srcDoc={srcDoc}
              device={preview.device}
              refreshKey={refreshKey}
              onNavigate={changePage}
            />
          ) : (
            <PreviewEmptyState />
          )}
        </div>
      </section>
    </FullscreenPreview>
  )
}
