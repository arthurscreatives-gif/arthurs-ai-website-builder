import { Check, Copy, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import type { ConversationMessage } from '../types/conversation'

type AssistantMessageProps = {
  message: ConversationMessage
  onRetry: () => void
}

export function AssistantMessage({
  message,
  onRetry,
}: AssistantMessageProps) {
  const [copied, setCopied] = useState(false)
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(message.timestamp)

  const copyMessage = async () => {
    await navigator.clipboard?.writeText(message.content)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <article className="message-row assistant-message-row">
      <div className="assistant-avatar small" aria-hidden="true">
        A
      </div>
      <div className="assistant-message-wrap">
        <div
          className={
            message.status === 'error'
              ? 'message-bubble assistant-message error'
              : 'message-bubble assistant-message'
          }
        >
          {message.status === 'error' ? (
            <p>{message.error}</p>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSanitize]}
              components={{
                a: ({ children, ...props }) => (
                  <a {...props} target="_blank" rel="noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>
        <div className="message-meta">
          <time dateTime={new Date(message.timestamp).toISOString()}>{time}</time>
          {message.status !== 'error' ? (
            <button type="button" onClick={copyMessage} aria-label="Copy message">
              {copied ? <Check aria-hidden="true" size={13} /> : <Copy aria-hidden="true" size={13} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          ) : (
            <button type="button" onClick={onRetry} aria-label="Retry response">
              <RefreshCw aria-hidden="true" size={13} />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
