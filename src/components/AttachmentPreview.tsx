import { FileImage, X } from 'lucide-react'
import type { Attachment } from '../types/conversation'

type AttachmentPreviewProps = {
  attachments: Attachment[]
  onRemove: (id: string) => void
}

export function AttachmentPreview({
  attachments,
  onRemove,
}: AttachmentPreviewProps) {
  if (!attachments.length) return null

  return (
    <div className="attachment-preview-list" aria-label="Prompt attachments">
      {attachments.map((attachment) => (
        <div className="attachment-preview" key={attachment.id}>
          {attachment.previewUrl ? (
            <img
              src={attachment.previewUrl}
              alt=""
              width="44"
              height="44"
            />
          ) : (
            <span className="attachment-file-icon" aria-hidden="true">
              <FileImage size={18} />
            </span>
          )}
          <span className="attachment-name" title={attachment.name}>
            {attachment.name}
          </span>
          <button
            type="button"
            aria-label={`Remove ${attachment.name}`}
            onClick={() => onRemove(attachment.id)}
          >
            <X aria-hidden="true" size={13} />
          </button>
        </div>
      ))}
    </div>
  )
}
