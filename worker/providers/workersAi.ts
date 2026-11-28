import { ProviderError, type ProviderRequest, type TextProvider } from './types.ts'
import { parseProviderEvent, readServerSentEvents } from './sse.ts'

const DEFAULT_MODEL = '@cf/openai/gpt-oss-120b'

export function createWorkersAIProvider(
  config: {
    ai?: {
      run: (
        model: string,
        input: Record<string, unknown>,
      ) => Promise<unknown>
    }
    model?: string
  },
): TextProvider {
  const model = config.model || DEFAULT_MODEL

  return {
    id: 'workers-ai',
    model,
    configured: Boolean(config.ai),
    async complete(request: ProviderRequest): Promise<string> {
      if (!config.ai) {
        throw new ProviderError(
          'workers-ai',
          'PROVIDER_NOT_CONFIGURED',
          'The Workers AI provider is not configured.',
          false,
        )
      }

      let result: unknown
      try {
        result = await config.ai.run(model, {
          messages: [
            { role: 'system', content: request.system },
            { role: 'user', content: request.prompt },
          ],
          max_tokens: request.maxOutputTokens ?? 3500,
          stream: true,
        })
      } catch {
        if (request.signal.aborted) {
          throw new ProviderError(
            'workers-ai',
            'REQUEST_CANCELLED',
            'The generation request was cancelled.',
            false,
            true,
          )
        }
        throw new ProviderError(
          'workers-ai',
          'WORKERS_AI_UNAVAILABLE',
          'The Workers AI service could not complete the request.',
          true,
        )
      }

      const stream =
        result instanceof Response
          ? result.body
          : result instanceof ReadableStream
            ? result
            : null
      if (!stream) {
        throw new ProviderError(
          'workers-ai',
          'WORKERS_AI_INVALID_STREAM',
          'Workers AI returned an unsupported streaming response.',
          true,
        )
      }

      let text = ''
      for await (const event of readServerSentEvents(
        stream,
        'workers-ai',
        request.signal,
      )) {
        const payload = parseProviderEvent(event.data, 'workers-ai')
        if (!payload) continue
        if (typeof payload.response === 'string') {
          text += payload.response
          request.onText?.(payload.response)
        } else if (
          typeof payload.choices === 'object' &&
          payload.choices !== null &&
          '0' in payload.choices
        ) {
          const choice = payload.choices[0]
          if (
            typeof choice === 'object' &&
            choice !== null &&
            'delta' in choice &&
            typeof choice.delta === 'object' &&
            choice.delta !== null &&
            'content' in choice.delta &&
            typeof choice.delta.content === 'string'
          ) {
            text += choice.delta.content
            request.onText?.(choice.delta.content)
          }
        }
        if (payload.error) {
          throw new ProviderError(
            'workers-ai',
            'WORKERS_AI_GENERATION_FAILED',
            'Workers AI could not complete the request.',
            true,
          )
        }
      }
      if (!text.trim()) {
        throw new ProviderError(
          'workers-ai',
          'WORKERS_AI_EMPTY_RESPONSE',
          'Workers AI returned no content.',
          true,
        )
      }
      return text
    },
  }
}
