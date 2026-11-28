import { createAnthropicMessagesProvider } from './anthropicMessages.ts'
import { createOpenAIResponsesProvider } from './openaiResponses.ts'
import { createWorkersAIProvider } from './workersAi.ts'
import type {
  ProviderEnvironment,
  ProviderId,
  TextProvider,
} from './types.ts'

const DEFAULT_ORDER: ProviderId[] = ['openai', 'anthropic', 'workers-ai']
const VALID_PROVIDER_IDS = new Set<ProviderId>(DEFAULT_ORDER)

export function createProviderRegistry(
  env: ProviderEnvironment,
  fetcher: typeof fetch,
): { providers: Map<ProviderId, TextProvider>; order: ProviderId[] } {
  const providers = new Map<ProviderId, TextProvider>([
    [
      'openai',
      createOpenAIResponsesProvider(
        {
          apiKey: env.OPENAI_API_KEY,
          endpoint: env.OPENAI_API_ENDPOINT,
          model: env.OPENAI_MODEL,
        },
        fetcher,
      ),
    ],
    [
      'anthropic',
      createAnthropicMessagesProvider(
        {
          apiKey: env.ANTHROPIC_API_KEY,
          endpoint: env.ANTHROPIC_API_ENDPOINT,
          model: env.ANTHROPIC_MODEL,
        },
        fetcher,
      ),
    ],
    [
      'workers-ai',
      createWorkersAIProvider({
        ai: env.AI,
        model: env.WORKERS_AI_MODEL,
      }),
    ],
  ])
  const configuredOrder = env.GENERATION_PROVIDER_ORDER
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  if (!configuredOrder) return { providers, order: DEFAULT_ORDER }
  const order = configuredOrder.filter(
    (item): item is ProviderId =>
      VALID_PROVIDER_IDS.has(item as ProviderId),
  )
  if (
    order.length === 0 ||
    order.length !== configuredOrder.length ||
    new Set(order).size !== order.length
  ) {
    throw new Error('GENERATION_PROVIDER_ORDER contains an invalid provider list.')
  }
  return { providers, order }
}

export const DEFAULT_PROVIDER_ORDER = DEFAULT_ORDER
