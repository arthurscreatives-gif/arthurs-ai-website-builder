import type { ConversationMessage } from '../types/conversation'

export function UserMessage({ message }: { message: ConversationMessage }) {
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(message.timestamp)

  return (
    <article className="message-row user-message-row">
      <div className="message-bubble user-message">
        {message.attachments?.length ? (
          <div className="message-attachments" aria-label="Attached images">
            {message.attachments.map((attachment) => (
              <img
                key={attachment.id}
                src={attachment.previewUrl}
                alt={attachment.name}
                width="56"
                height="56"
              />
            ))}
          </div>
        ) : null}
        <p>{message.content}</p>
        <time dateTime={new Date(message.timestamp).toISOString()}>{time}</time>
      </div>
    </article>
  )
}
