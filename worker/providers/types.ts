export type ProviderId = 'openai' | 'anthropic' | 'workers-ai'

export type ProviderRequest = {
  system: string
  prompt: string
  signal: AbortSignal
  onText?: (chunk: string) => void
  maxOutputTokens?: number
}

export type TextProvider = {
  id: ProviderId
  model: string
  configured: boolean
  complete: (request: ProviderRequest) => Promise<string>
}

export type ProviderEnvironment = {
  AI?: {
    run: (
      model: string,
      input: Record<string, unknown>,
    ) => Promise<unknown>
  }
  OPENAI_API_KEY?: string
  OPENAI_API_ENDPOINT?: string
  OPENAI_MODEL?: string
  ANTHROPIC_API_KEY?: string
  ANTHROPIC_API_ENDPOINT?: string
  ANTHROPIC_MODEL?: string
  WORKERS_AI_MODEL?: string
  GENERATION_PROVIDER_ORDER?: string
}

export class ProviderError extends Error {
  readonly provider: ProviderId
  readonly code: string
  readonly retryable: boolean
  readonly cancelled: boolean

  constructor(
    provider: ProviderId,
    code: string,
    message: string,
    retryable: boolean,
    cancelled = false,
  ) {
    super(message)
    this.provider = provider
    this.code = code
    this.retryable = retryable
    this.cancelled = cancelled
  }
}

export type ServerSentEvent = {
  event?: string
  data: string
}
