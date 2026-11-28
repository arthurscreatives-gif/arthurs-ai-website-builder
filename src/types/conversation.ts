export type ConversationRole = 'user' | 'assistant'

export type Attachment = {
  id: string
  name: string
  type: string
  size: number
  previewUrl: string
}

export type ConversationMessage = {
  id: string
  role: ConversationRole
  content: string
  timestamp: number
  status?: 'complete' | 'streaming' | 'error'
  error?: string
  attachments?: Attachment[]
}

export type Conversation = {
  id: string
  title: string
  messages: ConversationMessage[]
  updatedAt: number
}

export type GenerationStatus =
  | 'idle'
  | 'analyzing'
  | 'planning'
  | 'generating'
  | 'styling'
  | 'preparing'
  | 'complete'
  | 'failed'
  | 'cancelled'

export type GenerationProgressUpdate = {
  status: GenerationStatus
  progress: number
  label: string
  mode?: 'live' | 'demo'
  provider?: 'openai' | 'anthropic' | 'workers-ai'
}
