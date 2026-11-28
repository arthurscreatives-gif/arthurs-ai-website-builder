import type { GenerationProgressUpdate } from '../types/conversation'
import type {
  GenerateWebsiteError,
  GenerateWebsiteSuccess,
} from '../types/generation'
import type { WebsiteDocument } from '../types/preview'

export type GenerationStreamCallbacks = {
  onStatus: (update: GenerationProgressUpdate) => void
  onChunk: (text: string) => void
  onComplete: (result: GenerateWebsiteSuccess) => void
  onError: (error: GenerateWebsiteError) => void
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isWebsiteDocument = (value: unknown): value is WebsiteDocument => {
  if (!isRecord(value)) return false
  if (
    typeof value.id !== 'string' ||
    (value.templateId !== 'business' &&
      value.templateId !== 'store' &&
      value.templateId !== 'portfolio') ||
    typeof value.title !== 'string' ||
    typeof value.accent !== 'string' ||
    !/^#[0-9a-f]{6}$/i.test(value.accent) ||
    !Array.isArray(value.pages) ||
    value.pages.length < 1 ||
    value.pages.length > 7 ||
    !isRecord(value.content)
  ) {
    return false
  }
  const pageIds = new Set<string>()
  const pagesValid = value.pages.every((page) => {
    if (!isRecord(page) || typeof page.id !== 'string') return false
    const id = page.id
    if (
      !['home', 'about', 'services', 'products', 'portfolio', 'contact', 'insights'].includes(id) ||
      typeof page.title !== 'string' ||
      page.path !== `/${id}` ||
      pageIds.has(id)
    ) {
      return false
    }
    pageIds.add(id)
    return true
  })
  const content = value.content
  const validStringList = (
    items: unknown,
    min: number,
    max: number,
  ): items is string[] =>
    Array.isArray(items) &&
    items.length >= min &&
    items.length <= max &&
    items.every((item) => typeof item === 'string' && item.length > 0)
  return (
    pagesValid &&
    pageIds.has('home') &&
    typeof content.tagline === 'string' &&
    typeof content.heroTitle === 'string' &&
    typeof content.heroDescription === 'string' &&
    typeof content.ctaLabel === 'string' &&
    typeof content.aboutTitle === 'string' &&
    typeof content.aboutDescription === 'string' &&
    validStringList(content.services, 1, 4) &&
    validStringList(content.testimonials, 1, 3) &&
    validStringList(content.portfolioItems, 1, 6) &&
    Array.isArray(content.products) &&
    content.products.length >= 1 &&
    content.products.length <= 6 &&
    content.products.every(
      (product) =>
        isRecord(product) &&
        typeof product.name === 'string' &&
        typeof product.price === 'string',
    )
  )
}

const isSuccess = (value: unknown): value is GenerateWebsiteSuccess =>
  isRecord(value) &&
  value.ok === true &&
  value.mode === 'live' &&
  (value.provider === 'openai' ||
    value.provider === 'anthropic' ||
    value.provider === 'workers-ai') &&
  Array.isArray(value.fallbacks) &&
  value.fallbacks.every(
    (provider) =>
      provider === 'openai' ||
      provider === 'anthropic' ||
      provider === 'workers-ai',
  ) &&
  typeof value.assistantMessage === 'string' &&
  isWebsiteDocument(value.document)

const isError = (value: unknown): value is GenerateWebsiteError =>
  isRecord(value) &&
  typeof value.code === 'string' &&
  typeof value.message === 'string' &&
  typeof value.retryable === 'boolean'

const parseEvent = (frame: string): { event: string; data: string } | null => {
  let event = 'message'
  const data: string[] = []
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).trim()
    else if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
  }
  return data.length ? { event, data: data.join('\n') } : null
}

export async function consumeGenerationStream(
  response: Response,
  callbacks: GenerationStreamCallbacks,
  signal?: AbortSignal,
): Promise<'complete' | 'error'> {
  if (!response.body) throw new Error('Generation stream has no response body.')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let terminal: 'complete' | 'error' | undefined
  const cancelRead = () => {
    void reader.cancel()
  }
  signal?.addEventListener('abort', cancelRead, { once: true })

  const consumeFrame = (frame: string) => {
    const parsed = parseEvent(frame)
    if (!parsed) return
    let payload: unknown
    try {
      payload = JSON.parse(parsed.data) as unknown
    } catch {
      throw new Error('Generation stream contained invalid JSON.')
    }

    if (parsed.event === 'status' && isRecord(payload)) {
      if (
        ['idle', 'analyzing', 'planning', 'generating', 'styling', 'preparing', 'complete', 'failed', 'cancelled'].includes(String(payload.status)) &&
        typeof payload.status === 'string' &&
        typeof payload.progress === 'number' &&
        payload.progress >= 0 &&
        payload.progress <= 100 &&
        typeof payload.label === 'string'
      ) {
        callbacks.onStatus(payload as GenerationProgressUpdate)
        return
      }
    } else if (parsed.event === 'chunk' && isRecord(payload)) {
      if (typeof payload.text === 'string') {
        callbacks.onChunk(payload.text)
        return
      }
    } else if (parsed.event === 'complete' && isSuccess(payload)) {
      callbacks.onComplete(payload)
      terminal = 'complete'
      return
    } else if (parsed.event === 'error' && isRecord(payload)) {
      if (isError(payload.error)) {
        callbacks.onError(payload.error)
        terminal = 'error'
        return
      }
    }
    throw new Error('Generation stream contained an unsupported event.')
  }

  try {
    while (true) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      if (buffer.length > 128_000) {
        throw new Error('Generation stream event exceeded the supported size.')
      }
      const frames = buffer.split(/\r?\n\r?\n/)
      buffer = frames.pop() ?? ''
      for (const frame of frames) consumeFrame(frame)
      if (done) break
    }
    if (buffer.trim()) consumeFrame(buffer)
    if (!terminal) throw new Error('Generation stream ended without a final result.')
    return terminal
  } finally {
    signal?.removeEventListener('abort', cancelRead)
    if (signal?.aborted) {
      try {
        await reader.cancel()
      } catch {
        // The stream may already be closed.
      }
    }
    reader.releaseLock()
  }
}
