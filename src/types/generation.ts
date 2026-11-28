import type { WebsiteDocument } from './preview'

export type GenerateWebsiteRequest = {
  prompt: string
  currentDocument: WebsiteDocument | null
}

export type GenerationProviderId = 'openai' | 'anthropic' | 'workers-ai'

export type GenerateWebsiteSuccess = {
  ok: true
  mode: 'live'
  provider: GenerationProviderId
  fallbacks: GenerationProviderId[]
  reviewedBy?: GenerationProviderId
  assistantMessage: string
  document: WebsiteDocument
}

export type GenerateWebsiteError = {
  code: string
  message: string
  retryable: boolean
}

export type GenerateWebsiteFailure = {
  ok: false
  error: GenerateWebsiteError
}

export type GenerateWebsiteResponse =
  | GenerateWebsiteSuccess
  | GenerateWebsiteFailure

export type GenerationSseEvent =
  | { type: 'status'; update: import('./conversation').GenerationProgressUpdate }
  | { type: 'chunk'; text: string }
  | { type: 'complete'; result: GenerateWebsiteSuccess }
  | { type: 'error'; error: GenerateWebsiteError }

export type GeneratedWebsiteContent = {
  tagline: string
  heroTitle: string
  heroDescription: string
  ctaLabel: string
  aboutTitle: string
  aboutDescription: string
  services: string[]
  testimonials: string[]
  products: Array<{ name: string; price: string }>
  portfolioItems: string[]
}
