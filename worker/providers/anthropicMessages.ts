import { ProviderError, type ProviderRequest, type TextProvider } from './types.ts'
import { parseProviderEvent, readServerSentEvents } from './sse.ts'

const DEFAULT_ENDPOINT = 'https://api.anthropic.com/v1/messages'
const DEFAULT_MODEL = 'claude-sonnet-5-5'

export function createAnthropicMessagesProvider(
  config: {
    apiKey?: string
    endpoint?: string
    model?: string
  },
  fetcher: typeof fetch,
): TextProvider {
  const endpoint = config.endpoint || DEFAULT_ENDPOINT
  const model = config.model || DEFAULT_MODEL

  return {
    id: 'anthropic',
    model,
    configured: Boolean(config.apiKey),
    async complete(request: ProviderRequest): Promise<string> {
      if (!config.apiKey) {
        throw new ProviderError(
          'anthropic',
          'PROVIDER_NOT_CONFIGURED',
          'The Anthropic provider is not configured.',
          false,
        )
      }

      let response: Response
      try {
        response = await fetcher(endpoint, {
          method: 'POST',
          signal: request.signal,
          headers: {
            'content-type': 'application/json',
            'anthropic-version': '2023-06-01',
            'x-api-key': config.apiKey,
            accept: 'text/event-stream',
          },
          body: JSON.stringify({
            model,
            max_tokens: request.maxOutputTokens ?? 1800,
            system: request.system,
            messages: [{ role: 'user', content: request.prompt }],
            stream: true,
          }),
        })
      } catch {
        if (request.signal.aborted) {
          throw new ProviderError(
            'anthropic',
            'REQUEST_CANCELLED',
            'The generation request was cancelled.',
            false,
            true,
          )
        }
        throw new ProviderError(
          'anthropic',
          'ANTHROPIC_UNAVAILABLE',
          'The Anthropic service could not be reached.',
          true,
        )
      }

      if (!response.ok || !response.body) {
        throw new ProviderError(
          'anthropic',
          response.status === 401 || response.status === 403
            ? 'ANTHROPIC_CONFIGURATION_ERROR'
            : 'ANTHROPIC_UNAVAILABLE',
          response.status === 401 || response.status === 403
            ? 'The Anthropic provider rejected its server-side credentials.'
            : 'The Anthropic service could not complete the request.',
          response.status === 429 || response.status >= 500 || response.status === 404,
        )
      }

      let result = ''
      for await (const event of readServerSentEvents(
        response.body,
        'anthropic',
        request.signal,
      )) {
        const payload = parseProviderEvent(event.data, 'anthropic')
        if (!payload) continue
        if (payload.type === 'error' || event.event === 'error') {
          throw new ProviderError(
            'anthropic',
            'ANTHROPIC_GENERATION_FAILED',
            'The Anthropic service could not complete the request.',
            true,
          )
        }
        if (
          payload.type === 'content_block_delta' &&
          typeof payload.delta === 'object' &&
          payload.delta !== null &&
          'type' in payload.delta &&
          payload.delta.type === 'text_delta' &&
          'text' in payload.delta &&
          typeof payload.delta.text === 'string'
        ) {
          result += payload.delta.text
          request.onText?.(payload.delta.text)
        }
      }
      if (!result.trim()) {
        throw new ProviderError(
          'anthropic',
          'ANTHROPIC_EMPTY_RESPONSE',
          'The Anthropic service returned no content.',
          true,
        )
      }
      return result
    },
  }
}
