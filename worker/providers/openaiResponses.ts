import { ProviderError, type ProviderRequest, type TextProvider } from './types.ts'
import { parseProviderEvent, readServerSentEvents } from './sse.ts'

const DEFAULT_ENDPOINT = 'https://api.openai.com/v1/responses'
const DEFAULT_MODEL = 'gpt-6.2-sol'

export function createOpenAIResponsesProvider(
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
    id: 'openai',
    model,
    configured: Boolean(config.apiKey),
    async complete(request: ProviderRequest): Promise<string> {
      if (!config.apiKey) {
        throw new ProviderError(
          'openai',
          'PROVIDER_NOT_CONFIGURED',
          'The OpenAI provider is not configured.',
          false,
        )
      }

      let response: Response
      try {
        response = await fetcher(endpoint, {
          method: 'POST',
          signal: request.signal,
          headers: {
            authorization: `Bearer ${config.apiKey}`,
            'content-type': 'application/json',
            accept: 'text/event-stream',
          },
          body: JSON.stringify({
            model,
            input: [
              { role: 'system', content: request.system },
              { role: 'user', content: request.prompt },
            ],
            max_output_tokens: request.maxOutputTokens ?? 3500,
            stream: true,
          }),
        })
      } catch {
        if (request.signal.aborted) {
          throw new ProviderError(
            'openai',
            'REQUEST_CANCELLED',
            'The generation request was cancelled.',
            false,
            true,
          )
        }
        throw new ProviderError(
          'openai',
          'OPENAI_UNAVAILABLE',
          'The OpenAI generation service could not be reached.',
          true,
        )
      }

      if (!response.ok || !response.body) {
        throw new ProviderError(
          'openai',
          response.status === 401 || response.status === 403
            ? 'OPENAI_CONFIGURATION_ERROR'
            : 'OPENAI_UNAVAILABLE',
          response.status === 401 || response.status === 403
            ? 'The OpenAI provider rejected its server-side credentials.'
            : 'The OpenAI generation service could not complete the request.',
          response.status === 429 || response.status >= 500 || response.status === 404,
        )
      }

      let result = ''
      for await (const event of readServerSentEvents(
        response.body,
        'openai',
        request.signal,
      )) {
        const payload = parseProviderEvent(event.data, 'openai')
        if (!payload) continue
        if (payload.type === 'error' || payload.type === 'response.failed') {
          throw new ProviderError(
            'openai',
            'OPENAI_GENERATION_FAILED',
            'The OpenAI provider could not complete the request.',
            true,
          )
        }
        if (
          payload.type === 'response.output_text.delta' &&
          typeof payload.delta === 'string'
        ) {
          result += payload.delta
          request.onText?.(payload.delta)
        }
      }
      if (!result.trim()) {
        throw new ProviderError(
          'openai',
          'OPENAI_EMPTY_RESPONSE',
          'The OpenAI provider returned no website content.',
          true,
        )
      }
      return result
    },
  }
}
