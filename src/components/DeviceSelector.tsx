import { Monitor, Smartphone, Tablet } from 'lucide-react'
import type { PreviewDevice } from '../types/preview'

const devices: Array<{
  id: PreviewDevice
  label: string
  icon: typeof Monitor
}> = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
]

export function DeviceSelector({
  device,
  onChange,
}: {
  device: PreviewDevice
  onChange: (device: PreviewDevice) => void
}) {
  return (
    <div className="device-selector" aria-label="Preview device">
      {devices.map(({ id, label, icon: Icon }) => (
        <button
          type="button"
          key={id}
          className={device === id ? 'active' : ''}
          aria-label={`${label} preview`}
          aria-pressed={device === id}
          data-tooltip={`${label} preview`}
          onClick={() => onChange(id)}
        >
          <Icon aria-hidden="true" size={15} />
        </button>
      ))}
    </div>
  )
}
