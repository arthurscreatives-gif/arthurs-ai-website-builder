import { Maximize2, Minimize2, RefreshCw } from 'lucide-react'
import type {
  PreviewDevice,
  PreviewState,
  WebsiteDocument,
} from '../types/preview'
import { DeviceSelector } from './DeviceSelector'
import { PreviewPageSelector } from './PreviewPageSelector'
import { PreviewStatus } from './PreviewStatus'

type PreviewToolbarProps = {
  preview: PreviewState
  document: WebsiteDocument | null
  activePage: string
  fullscreen: boolean
  onDeviceChange: (device: PreviewDevice) => void
  onPageChange: (page: string) => void
  onRefresh: () => void
  onFullscreen: () => void
}

export function PreviewToolbar({
  preview,
  document,
  activePage,
  fullscreen,
  onDeviceChange,
  onPageChange,
  onRefresh,
  onFullscreen,
}: PreviewToolbarProps) {
  const page =
    document?.pages.find((item) => item.id === activePage) ??
    document?.pages[0]
  const deviceSize =
    preview.device === 'desktop'
      ? '1440 px'
      : preview.device === 'tablet'
        ? '768 px'
        : '390 px'

  return (
    <header className="preview-toolbar">
      <DeviceSelector device={preview.device} onChange={onDeviceChange} />
      {document ? (
        <PreviewPageSelector
          document={document}
          activePage={activePage}
          onChange={onPageChange}
        />
      ) : (
        <span className="preview-path">/home</span>
      )}
      <span className="preview-path">
        {document && page ? page.path : '/home'}
      </span>
      <span className="device-dimension">{deviceSize}</span>
      <PreviewStatus status={preview.status} />
      <button
        type="button"
        className="preview-toolbar-button"
        aria-label="Refresh preview"
        data-tooltip="Refresh preview"
        disabled={!document}
        onClick={onRefresh}
      >
        <RefreshCw
          aria-hidden="true"
          size={15}
          className={preview.status === 'refreshing' ? 'refreshing-icon' : ''}
        />
      </button>
      <button
        type="button"
        className="preview-toolbar-button"
        aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}
        data-tooltip={fullscreen ? 'Exit full screen' : 'Full screen'}
        onClick={onFullscreen}
      >
        {fullscreen ? (
          <Minimize2 aria-hidden="true" size={15} />
        ) : (
          <Maximize2 aria-hidden="true" size={15} />
        )}
      </button>
    </header>
  )
}
