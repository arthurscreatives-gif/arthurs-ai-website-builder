import { useEffect, useRef, useState } from 'react'
import { Bot, ChevronLeft, History, Plus, Trash2 } from 'lucide-react'
import type { Conversation } from '../types/conversation'

type ConversationHeaderProps = {
  conversations: Conversation[]
  activeConversationId: string
  onNewConversation: () => void
  onClearConversation: () => void
  onSelectConversation: (id: string) => void
  onCollapse: () => void
}

export function ConversationHeader({
  conversations,
  activeConversationId,
  onNewConversation,
  onClearConversation,
  onSelectConversation,
  onCollapse,
}: ConversationHeaderProps) {
  const [historyOpen, setHistoryOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!historyOpen) return
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setHistoryOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setHistoryOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [historyOpen])

  const clearConversation = () => {
    if (window.confirm('Clear this conversation? This cannot be undone.')) {
      onClearConversation()
      setHistoryOpen(false)
    }
  }

  return (
    <header className="conversation-header">
      <div className="conversation-title">
        <span className="assistant-avatar" aria-hidden="true">
          <Bot size={16} />
        </span>
        <div>
          <strong>AI Design Assistant</strong>
          <span>Arthur’s AI · Demo</span>
        </div>
      </div>

      <div className="conversation-header-actions">
        <button
          type="button"
          className="conversation-icon-button"
          aria-label="Start new conversation"
          data-tooltip="New conversation"
          onClick={onNewConversation}
        >
          <Plus aria-hidden="true" size={16} />
        </button>
        <div className="conversation-history" ref={menuRef}>
          <button
            type="button"
            className="conversation-icon-button"
            aria-label="Open conversation history"
            aria-haspopup="menu"
            aria-expanded={historyOpen}
            data-tooltip="Conversation history"
            onClick={() => setHistoryOpen((current) => !current)}
          >
            <History aria-hidden="true" size={16} />
          </button>
          {historyOpen && (
            <div className="conversation-history-menu" role="menu">
              <span>Local conversations</span>
              <div className="conversation-history-list">
                {conversations
                  .slice()
                  .sort((a, b) => b.updatedAt - a.updatedAt)
                  .map((conversation) => (
                    <button
                      type="button"
                      role="menuitem"
                      className={
                        conversation.id === activeConversationId
                          ? 'conversation-history-item active'
                          : 'conversation-history-item'
                      }
                      aria-current={
                        conversation.id === activeConversationId
                          ? 'page'
                          : undefined
                      }
                      key={conversation.id}
                      onClick={() => {
                        onSelectConversation(conversation.id)
                        setHistoryOpen(false)
                      }}
                    >
                      <span>{conversation.title}</span>
                      <small>
                        {conversation.messages.length
                          ? `${conversation.messages.length} messages`
                          : 'Empty'}
                      </small>
                    </button>
                  ))}
              </div>
              <button type="button" role="menuitem" onClick={clearConversation}>
                <Trash2 aria-hidden="true" size={14} />
                Clear conversation
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          className="conversation-icon-button"
          aria-label="Collapse conversation panel"
          data-tooltip="Collapse panel"
          onClick={onCollapse}
        >
          <ChevronLeft aria-hidden="true" size={17} />
        </button>
      </div>
    </header>
  )
}
