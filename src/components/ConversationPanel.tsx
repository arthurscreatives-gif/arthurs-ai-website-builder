import { useEffect, useRef, useState } from 'react'
import { PanelRightOpen } from 'lucide-react'
import type {
  Attachment,
  Conversation,
  ConversationMessage,
  GenerationProgressUpdate,
} from '../types/conversation'
import type { WebsiteDocument } from '../types/preview'
import { generationService } from '../services/generationService'
import { ConversationHeader } from './ConversationHeader'
import { ConversationEmptyState } from './ConversationEmptyState'
import { MessageList } from './MessageList'
import { PromptComposer } from './PromptComposer'
import { SuggestedPrompts } from './SuggestedPrompts'
import { GenerationProgress } from './GenerationProgress'

const CONVERSATIONS_STORAGE_KEY = 'arthurs-ai-conversations'
const ACTIVE_CONVERSATION_STORAGE_KEY = 'arthurs-ai-active-conversation'
const LEGACY_CONVERSATION_STORAGE_KEY = 'arthurs-ai-conversation'

const createConversation = (title = 'New conversation'): Conversation => ({
  id: crypto.randomUUID(),
  title,
  messages: [],
  updatedAt: Date.now(),
})

const loadConversations = (): Conversation[] => {
  const saved = localStorage.getItem(CONVERSATIONS_STORAGE_KEY)
  if (saved) {
    try {
      const conversations = JSON.parse(saved) as Conversation[]
      if (Array.isArray(conversations) && conversations.length) {
        return conversations
      }
    } catch {
      // Fall through to the legacy single-conversation migration.
    }
  }

  const legacy = localStorage.getItem(LEGACY_CONVERSATION_STORAGE_KEY)
  if (legacy) {
    try {
      const conversation = JSON.parse(legacy) as Conversation
      if (conversation?.id && Array.isArray(conversation.messages)) {
        return [conversation]
      }
    } catch {
      // Create a fresh conversation when stored data is invalid.
    }
  }

  return [createConversation('Local demo conversation')]
}

export function ConversationPanel({
  currentDocument,
  onWebsiteGenerated,
}: {
  currentDocument: WebsiteDocument | null
  onWebsiteGenerated?: (document: WebsiteDocument) => void
}) {
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations)
  const [activeConversationId, setActiveConversationId] = useState(() => {
    const savedId = localStorage.getItem(ACTIVE_CONVERSATION_STORAGE_KEY)
    const current = conversations
    return savedId && current.some((conversation) => conversation.id === savedId)
      ? savedId
      : current[0].id
  })
  const [prompt, setPrompt] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [collapsed, setCollapsed] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState<GenerationProgressUpdate>({
    status: 'idle',
    progress: 0,
    label: 'Ready',
  })
  const stopRef = useRef<(() => void) | null>(null)

  const conversation =
    conversations.find((item) => item.id === activeConversationId) ??
    conversations[0]

  useEffect(() => {
    localStorage.setItem(
      CONVERSATIONS_STORAGE_KEY,
      JSON.stringify(conversations),
    )
  }, [conversations])

  useEffect(() => {
    localStorage.setItem(ACTIVE_CONVERSATION_STORAGE_KEY, activeConversationId)
  }, [activeConversationId])

  const updateConversation = (
    id: string,
    update: (current: Conversation) => Conversation,
  ) => {
    setConversations((current) =>
      current.map((item) => (item.id === id ? update(item) : item)),
    )
  }

  const persistMessages = (
    id: string,
    messages: ConversationMessage[],
    title?: string,
  ) => {
    updateConversation(id, (current) => ({
      ...current,
      title: title ?? current.title,
      messages,
      updatedAt: Date.now(),
    }))
  }

  const startSubmission = (submittedPrompt: string, retried = false) => {
    const promptText = submittedPrompt.trim()
    if (!promptText || isGenerating) return

    const conversationId = conversation.id
    const assistantId = crypto.randomUUID()
    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: promptText,
      timestamp: Date.now(),
      attachments: retried ? [] : attachments,
    }
    const streamingMessage: ConversationMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      status: 'streaming',
    }
    const title = promptText.length > 36
      ? `${promptText.slice(0, 36).trim()}…`
      : promptText

    persistMessages(
      conversationId,
      [
        ...(retried
          ? conversation.messages.filter(
              (message) =>
                !(message.status === 'error' && message.role === 'assistant'),
            )
          : conversation.messages),
        ...(retried ? [] : [userMessage]),
        streamingMessage,
      ],
      conversation.title === 'New conversation' ||
      conversation.title === 'Local demo conversation'
        ? title
        : conversation.title,
    )

    setIsGenerating(true)
    setProgress({
      status: 'analyzing',
      progress: 12,
      label: 'Analyzing requirements',
    })
    setPrompt('')

    const submissionAttachments = retried ? [] : attachments
    setAttachments([])

    stopRef.current = generationService.submit({
      prompt: promptText,
      conversationId,
      attachments: submissionAttachments,
      currentDocument,
      onStatus: setProgress,
      onChunk: (chunk) => {
        updateConversation(conversationId, (current) => ({
          ...current,
          updatedAt: Date.now(),
          messages: current.messages.map((message) =>
            message.id === assistantId
              ? { ...message, content: `${message.content}${chunk}` }
              : message,
          ),
        }))
      },
      onComplete: (message, document) => {
        updateConversation(conversationId, (current) => ({
          ...current,
          updatedAt: Date.now(),
          messages: current.messages.map((item) =>
            item.id === assistantId ? message : item,
          ),
        }))
        if (document) onWebsiteGenerated?.(document)
        setIsGenerating(false)
        stopRef.current = null
      },
      onError: (error) => {
        updateConversation(conversationId, (current) => ({
          ...current,
          updatedAt: Date.now(),
          messages: current.messages.map((item) =>
            item.id === assistantId
              ? { ...item, status: 'error', error }
              : item,
          ),
        }))
        setIsGenerating(false)
        stopRef.current = null
      },
    })
  }

  const stopGeneration = () => {
    stopRef.current?.()
    stopRef.current = null
    setIsGenerating(false)
    updateConversation(activeConversationId, (current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.status === 'streaming'
          ? {
              ...message,
              content: message.content || 'Generation cancelled before completion.',
              status: 'complete',
            }
          : message,
      ),
    }))
    setProgress({
      status: 'cancelled',
      progress: 0,
      label: 'Generation cancelled',
    })
  }

  const retryLastResponse = () => {
    const lastUserMessage = [...conversation.messages]
      .reverse()
      .find((message) => message.role === 'user')
    if (lastUserMessage) startSubmission(lastUserMessage.content, true)
  }

  const clearCurrentConversation = () => {
    stopGeneration()
    attachments.forEach((attachment) =>
      URL.revokeObjectURL(attachment.previewUrl),
    )
    setAttachments([])
    updateConversation(activeConversationId, (current) => ({
      ...current,
      title: 'New conversation',
      messages: [],
      updatedAt: Date.now(),
    }))
    setProgress({
      status: 'idle',
      progress: 0,
      label: 'Ready',
    })
  }

  const startNewConversation = () => {
    if (isGenerating) stopGeneration()
    attachments.forEach((attachment) =>
      URL.revokeObjectURL(attachment.previewUrl),
    )
    setAttachments([])
    setPrompt('')
    const newConversation = createConversation()
    setConversations((current) => [newConversation, ...current])
    setActiveConversationId(newConversation.id)
    setProgress({
      status: 'idle',
      progress: 0,
      label: 'Ready',
    })
  }

  const selectConversation = (id: string) => {
    if (isGenerating) stopGeneration()
    setActiveConversationId(id)
    setPrompt('')
    setAttachments([])
    setProgress({
      status: 'idle',
      progress: 0,
      label: 'Ready',
    })
  }

  if (collapsed) {
    return (
      <aside className="conversation-panel collapsed" aria-label="AI conversation panel">
        <button
          type="button"
          className="expand-conversation"
          aria-label="Expand conversation panel"
          onClick={() => setCollapsed(false)}
        >
          <PanelRightOpen aria-hidden="true" size={18} />
          <span>AI</span>
        </button>
      </aside>
    )
  }

  return (
    <aside className="conversation-panel" aria-label="AI conversation panel">
      <ConversationHeader
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewConversation={startNewConversation}
        onClearConversation={clearCurrentConversation}
        onSelectConversation={selectConversation}
        onCollapse={() => setCollapsed(true)}
      />
      <div className="conversation-body">
        {conversation.messages.length === 0 ? (
          <ConversationEmptyState />
        ) : (
          <MessageList
            messages={conversation.messages}
            isGenerating={isGenerating}
            onRetry={retryLastResponse}
          />
        )}
      </div>
      {progress.status !== 'idle' &&
        (isGenerating ||
          progress.status === 'complete' ||
          progress.status === 'failed' ||
          progress.status === 'cancelled') && (
          <GenerationProgress update={progress} />
        )}
      {conversation.messages.length === 0 && (
        <SuggestedPrompts onSelect={setPrompt} />
      )}
      <PromptComposer
        prompt={prompt}
        onPromptChange={setPrompt}
        attachments={attachments}
        onAttachmentsChange={setAttachments}
        onSend={() => startSubmission(prompt)}
        onStop={stopGeneration}
        isGenerating={isGenerating}
      />
    </aside>
  )
}
