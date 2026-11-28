import { Sparkles } from 'lucide-react'

export function ConversationEmptyState() {
  return (
    <div className="conversation-empty-state">
      <span className="empty-spark" aria-hidden="true">
        <Sparkles size={18} />
      </span>
      <h2>What would you like to create?</h2>
      <p>Describe a website idea or choose a starting direction below.</p>
    </div>
  )
}
