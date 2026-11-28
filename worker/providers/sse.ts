import { ProviderError, type ProviderId, type ServerSentEvent } from './types.ts'

export async function* readServerSentEvents(
  stream: ReadableStream<Uint8Array>,
  provider: ProviderId,
  signal: AbortSignal,
): AsyncGenerator<ServerSentEvent> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const cancelRead = () => {
    void reader.cancel()
  }
  signal.addEventListener('abort', cancelRead, { once: true })

  const parseFrame = (frame: string): ServerSentEvent | null => {
    let event: string | undefined
    const data: string[] = []
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim()
      if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
    }
    return data.length ? { event, data: data.join('\n') } : null
  }

  try {
    while (true) {
      if (signal.aborted) {
        throw new ProviderError(
          provider,
          'REQUEST_CANCELLED',
          'The generation request was cancelled.',
          false,
          true,
        )
      }
      const { done, value } = await reader.read()
      buffer += decoder.decode(value, { stream: !done })
      const frames = buffer.split(/\r?\n\r?\n/)
      buffer = frames.pop() ?? ''
      for (const frame of frames) {
        const parsed = parseFrame(frame)
        if (parsed) yield parsed
      }
      if (done) break
    }
    if (buffer.trim()) {
      const parsed = parseFrame(buffer)
      if (parsed) yield parsed
    }
  } catch (error) {
    if (error instanceof ProviderError) throw error
    if (signal.aborted) {
      throw new ProviderError(
        provider,
        'REQUEST_CANCELLED',
        'The generation request was cancelled.',
        false,
        true,
      )
    }
    throw new ProviderError(
      provider,
      'STREAM_FAILED',
      'The provider stream ended unexpectedly.',
      true,
    )
  } finally {
    signal.removeEventListener('abort', cancelRead)
    if (signal.aborted) {
      try {
        await reader.cancel()
      } catch {
        // The stream may already be closed.
      }
    }
    reader.releaseLock()
  }
}

export const parseProviderEvent = (
  data: string,
  provider: ProviderId,
): Record<string, unknown> | null => {
  if (data === '[DONE]') return null
  try {
    const value: unknown = JSON.parse(data)
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new Error('Expected object')
    }
    return value as Record<string, unknown>
  } catch {
    throw new ProviderError(
      provider,
      'INVALID_STREAM_EVENT',
      'The provider returned an invalid streaming event.',
      false,
    )
  }
}
