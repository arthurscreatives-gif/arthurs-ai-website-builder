import { useEffect, useRef } from 'react'
import type { ConversationMessage } from '../types/conversation'
import { AssistantMessage } from './AssistantMessage'
import { UserMessage } from './UserMessage'

type MessageListProps = {
  messages: ConversationMessage[]
  isGenerating: boolean
  onRetry: () => void
}

export function MessageList({
  messages,
  isGenerating,
  onRetry,
}: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isGenerating])

  return (
    <div className="message-list" role="log" aria-live="polite">
      {messages.map((message) =>
        message.role === 'user' ? (
          <UserMessage key={message.id} message={message} />
        ) : (
          <AssistantMessage
            key={message.id}
            message={message}
            onRetry={onRetry}
          />
        ),
      )}
      {isGenerating && (
        <div className="assistant-streaming" aria-label="Assistant is responding">
          <span />
          <span />
          <span />
        </div>
      )}
      <div ref={endRef} />
    </div>
  )
}
