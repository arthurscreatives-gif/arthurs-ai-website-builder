import type {
  Attachment,
  ConversationMessage,
  GenerationProgressUpdate,
} from '../types/conversation'
import type {
  GenerateWebsiteSuccess,
} from '../types/generation'
import type { WebsiteDocument } from '../types/preview'
import { consumeGenerationStream } from './generationStream'
import { mockConversationService } from './mockConversationService'
import { mockPreviewService } from './mockPreviewService'

type SubmitOptions = {
  prompt: string
  conversationId: string
  attachments: Attachment[]
  currentDocument: WebsiteDocument | null
  onStatus: (update: GenerationProgressUpdate) => void
  onChunk: (chunk: string) => void
  onComplete: (message: ConversationMessage, document?: WebsiteDocument) => void
  onError: (error: string) => void
}

const isGenerateResponse = (value: unknown): value is
  | GenerateWebsiteSuccess
  | { ok: false; error: { code: string; message: string; retryable: boolean } } => {
  if (!value || typeof value !== 'object') return false
  const result = value as Record<string, unknown>
  if (result.ok === true) {
    return (
      result.mode === 'live' &&
      typeof result.assistantMessage === 'string' &&
      Boolean(result.document && typeof result.document === 'object') &&
      ['openai', 'anthropic', 'workers-ai'].includes(String(result.provider)) &&
      Array.isArray(result.fallbacks)
    )
  }
  if (result.ok === false && result.error && typeof result.error === 'object') {
    const error = result.error as Record<string, unknown>
    return (
      typeof error.code === 'string' &&
      typeof error.message === 'string' &&
      typeof error.retryable === 'boolean'
    )
  }
  return false
}

const createAssistantMessage = (content: string): ConversationMessage => ({
  id: crypto.randomUUID(),
  role: 'assistant',
  content,
  timestamp: Date.now(),
  status: 'complete',
})

const runDemoFallback = (options: SubmitOptions, reason: string) => {
  options.onStatus({
    status: 'analyzing',
    progress: 12,
    label: 'Using the local template demonstration',
    mode: 'demo',
  })

  return mockConversationService.submit({
    ...options,
    onStatus: (update) => options.onStatus({ ...update, mode: 'demo' }),
    onComplete: (message) => {
      const result = mockPreviewService.resolvePrompt(
        options.prompt,
        {
          status: options.currentDocument ? 'ready' : 'no-website',
          document: options.currentDocument,
          activePage: 'home',
          device: 'desktop',
        },
      )
      const explanation = `## Local demo mode\n\n${reason} This response uses a local template-based demonstration, not live AI generation.${options.attachments.length ? '\n\nLocal attachments were not sent to any service.' : ''}\n\n`
      options.onComplete(
        { ...message, content: `${explanation}${message.content}` },
        result.handled ? result.document : undefined,
      )
    },
  })
}

export const generationService = {
  submit(options: SubmitOptions): () => void {
    const controller = new AbortController()
    let cancelled = false
    let streamTimer: number | undefined
    let stopDemo: (() => void) | undefined

    const cancel = () => {
      cancelled = true
      controller.abort()
      if (streamTimer !== undefined) window.clearInterval(streamTimer)
      stopDemo?.()
    }

    const run = async () => {
      options.onStatus({
        status: 'analyzing',
        progress: 12,
        label: 'Sending request to the Cloudflare Worker',
        mode: 'live',
      })
      options.onStatus({
        status: 'planning',
        progress: 30,
        label: 'Claude is planning the website',
        mode: 'live',
      })

      let response: Response
      try {
        response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            accept: 'text/event-stream, application/json',
          },
          body: JSON.stringify({
            prompt: options.prompt,
            currentDocument: options.currentDocument,
          }),
          signal: controller.signal,
        })
      } catch {
        if (!cancelled) {
          options.onError('The generation API could not be reached. Check the Worker configuration and retry.')
        }
        return
      }
      if (cancelled) return

      const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''
      if (contentType.includes('text/event-stream')) {
        let complete: GenerateWebsiteSuccess | undefined
        try {
          const terminal = await consumeGenerationStream(
            response,
            {
              onStatus: (update) =>
                options.onStatus({ ...update, mode: 'live' }),
              onChunk: options.onChunk,
              onComplete: (result) => {
                complete = result
              },
              onError: (error) => {
                options.onError(
                  `${error.message}${error.retryable ? ' Retry when the service is available.' : ''}`,
                )
              },
            },
            controller.signal,
          )
          if (terminal === 'complete' && complete && !cancelled) {
            options.onComplete(
              createAssistantMessage(complete.assistantMessage),
              complete.document,
            )
          }
        } catch {
          if (!cancelled) {
            options.onError('The generation stream ended unexpectedly. No preview was changed.')
          }
        }
        return
      }

      if (!contentType.includes('application/json')) {
        if (response.status === 404) {
          stopDemo = runDemoFallback(options, 'The local Vite server does not run the Cloudflare generation Worker.')
          return
        }
        options.onError('The generation API returned an unexpected response. No preview was changed.')
        return
      }

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        options.onError('The generation API returned invalid JSON. No preview was changed.')
        return
      }
      if (!isGenerateResponse(payload)) {
        options.onError('The generation API returned an invalid response. No preview was changed.')
        return
      }
      if (!payload.ok) {
        if (payload.error.code === 'PROVIDERS_NOT_CONFIGURED') {
          stopDemo = runDemoFallback(
            options,
            'Live generation is not configured in the Cloudflare Worker.',
          )
          return
        }
        options.onError(`${payload.error.message}${payload.error.retryable ? ' Retry when the service is available.' : ''}`)
        return
      }

      options.onStatus({
        status: 'preparing',
        progress: 90,
        label: 'Preparing the reviewed website preview',
        mode: 'live',
      })
      const attachmentNote = options.attachments.length
        ? '\n\nLocal attachments were not sent to the generation service.'
        : ''
      const content = `${payload.assistantMessage}${attachmentNote}`
      const chunks = content.match(/.{1,48}/gs) ?? [content]
      let index = 0
      streamTimer = window.setInterval(() => {
        if (cancelled) {
          if (streamTimer !== undefined) window.clearInterval(streamTimer)
          return
        }
        const chunk = chunks[index]
        if (chunk) {
          options.onChunk(chunk)
          index += 1
          return
        }
        if (streamTimer !== undefined) window.clearInterval(streamTimer)
        options.onStatus({
          status: 'complete',
          progress: 100,
          label: 'Generation complete',
          mode: 'live',
        })
        options.onComplete(createAssistantMessage(content), payload.document)
      }, 20)
    }

    void run()
    return cancel
  },
  retry(options: SubmitOptions): () => void {
    return this.submit(options)
  },
}
