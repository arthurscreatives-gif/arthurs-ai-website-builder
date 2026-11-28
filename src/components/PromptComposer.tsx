import { useEffect, useRef } from 'react'
import { Paperclip, Send, Square } from 'lucide-react'
import type { Attachment } from '../types/conversation'
import { AttachmentPreview } from './AttachmentPreview'

type PromptComposerProps = {
  prompt: string
  onPromptChange: (prompt: string) => void
  attachments: Attachment[]
  onAttachmentsChange: (attachments: Attachment[]) => void
  onSend: () => void
  onStop: () => void
  isGenerating: boolean
}

const MAX_CHARACTERS = 2000

export function PromptComposer({
  prompt,
  onPromptChange,
  attachments,
  onAttachmentsChange,
  onSend,
  onStop,
  isGenerating,
}: PromptComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = '40px'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 132)}px`
  }, [prompt])

  const removeAttachment = (id: string) => {
    const attachment = attachments.find((item) => item.id === id)
    if (attachment?.previewUrl) URL.revokeObjectURL(attachment.previewUrl)
    onAttachmentsChange(attachments.filter((item) => item.id !== id))
  }

  const addAttachments = (files: FileList | null) => {
    if (!files) return
    const nextAttachments = Array.from(files)
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, 4 - attachments.length)
      .map((file) => ({
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        previewUrl: URL.createObjectURL(file),
      }))
    onAttachmentsChange([...attachments, ...nextAttachments])
  }

  return (
    <div className="prompt-composer-wrap">
      <AttachmentPreview
        attachments={attachments}
        onRemove={removeAttachment}
      />
      <div className="prompt-composer">
        <textarea
          ref={textareaRef}
          name="prompt"
          value={prompt}
          maxLength={MAX_CHARACTERS}
          rows={1}
          placeholder="Describe what you want to build or change..."
          aria-label="Prompt"
          onChange={(event) => onPromptChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              if (!isGenerating && prompt.trim()) onSend()
            }
          }}
        />
        <div className="prompt-composer-actions">
          <div>
            <input
              ref={fileInputRef}
              className="attachment-input"
              type="file"
              accept="image/*"
              multiple
              aria-label="Add image attachments"
              onChange={(event) => {
                addAttachments(event.target.files)
                event.target.value = ''
              }}
            />
            <button
              type="button"
              className="composer-icon-button"
              aria-label="Add image attachments"
              data-tooltip="Add image"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip aria-hidden="true" size={16} />
            </button>
            <span className="character-counter" aria-label={`${prompt.length} of ${MAX_CHARACTERS} characters`}>
              {prompt.length}/{MAX_CHARACTERS}
            </span>
          </div>
          {isGenerating ? (
            <button
              type="button"
              className="stop-button"
              aria-label="Stop generation"
              onClick={onStop}
            >
              <Square aria-hidden="true" size={12} fill="currentColor" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              className="send-button"
              aria-label="Send prompt"
              disabled={!prompt.trim()}
              onClick={onSend}
            >
              <Send aria-hidden="true" size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
