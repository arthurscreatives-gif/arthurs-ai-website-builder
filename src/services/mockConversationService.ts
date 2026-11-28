import type {
  Attachment,
  ConversationMessage,
  GenerationProgressUpdate,
  GenerationStatus,
} from '../types/conversation'

type SubmitOptions = {
  prompt: string
  conversationId: string
  attachments: Attachment[]
  onStatus: (update: GenerationProgressUpdate) => void
  onChunk: (chunk: string) => void
  onComplete: (message: ConversationMessage) => void
  onError: (error: string) => void
}

type MockConversationService = {
  submit: (options: SubmitOptions) => () => void
  retry: (options: SubmitOptions) => () => void
}

const stages: Array<{ status: GenerationStatus; progress: number; label: string }> = [
  { status: 'analyzing', progress: 12, label: 'Analyzing requirements' },
  { status: 'planning', progress: 32, label: 'Planning website structure' },
  { status: 'generating', progress: 58, label: 'Generating components' },
  { status: 'styling', progress: 78, label: 'Applying styling' },
  { status: 'preparing', progress: 92, label: 'Preparing preview' },
  { status: 'complete', progress: 100, label: 'Generation complete' },
]

const responseFor = (prompt: string, attachments: Attachment[]) => {
  const attachmentNote = attachments.length
    ? `\n\nI have ${attachments.length} local attachment${attachments.length === 1 ? '' : 's'} ready for visual context.`
    : ''

  return `## Demo direction\n\nI can help shape this request: **${prompt}**\n\nI would organize the next step as:\n\n- A clear visual hierarchy\n- Responsive content sections\n- A consistent navy, gold, and electric-blue palette\n- Accessible typography and controls\n\n\`\`\`tsx\n// Demonstration only\n  +const section = "hero"\n\`\`\`\n\nThis is a simulated frontend response. No website code or external AI service has been used.${attachmentNote}`
}

const activeTimers = new Map<string, number[]>()

const run = (options: SubmitOptions) => {
  const timers: number[] = []
  activeTimers.set(options.conversationId, timers)
  let cancelled = false
  let chunkIndex = 0

  const stop = () => {
    cancelled = true
    timers.forEach((timer) => {
      window.clearTimeout(timer)
      window.clearInterval(timer)
    })
    activeTimers.delete(options.conversationId)
  }

  if (/error|fail/i.test(options.prompt)) {
    options.onStatus({ status: 'analyzing', progress: 12, label: 'Analyzing requirements' })
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        options.onStatus({ status: 'failed', progress: 35, label: 'Generation failed' })
        options.onError('The demonstration service could not complete this response. Retry to try again.')
      }
    }, 650)
    timers.push(timer)
    return stop
  }

  stages.forEach((stage, stageIndex) => {
    const timer = window.setTimeout(() => {
      if (cancelled) return
      options.onStatus(stage)

      if (stage.status === 'complete') {
        const response = responseFor(options.prompt, options.attachments)
        const chunks = response.match(/.{1,34}/gs) ?? [response]
        const streamTimer = window.setInterval(() => {
          if (cancelled) {
            window.clearInterval(streamTimer)
            return
          }
          const chunk = chunks[chunkIndex]
          if (chunk) {
            options.onChunk(chunk)
            chunkIndex += 1
            return
          }

          window.clearInterval(streamTimer)
          options.onComplete({
            id: crypto.randomUUID(),
            role: 'assistant',
            content: response,
            timestamp: Date.now(),
            status: 'complete',
          })
        }, 24)
        timers.push(streamTimer)
      }
    }, stageIndex * 180)
    timers.push(timer)
  })

  return stop
}

export const mockConversationService: MockConversationService = {
  submit: run,
  retry: run,
}
