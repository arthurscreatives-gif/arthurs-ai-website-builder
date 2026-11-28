import assert from 'node:assert/strict'
import test from 'node:test'
import { handleGenerate } from '../worker/index.ts'
import { renderDemoWebsite } from '../src/services/demoWebsites.ts'
import { consumeGenerationStream } from '../src/services/generationStream.ts'

const generatedDocument = {
  templateId: 'business',
  title: 'Northstar Studio',
  accent: '#2F7D66',
  pages: [
    { id: 'home', title: 'Home', path: '/home' },
    { id: 'about', title: 'About', path: '/about' },
    { id: 'services', title: 'Services', path: '/services' },
    { id: 'contact', title: 'Contact', path: '/contact' },
  ],
  content: {
    tagline: 'Design for what comes next',
    heroTitle: 'A better way to grow',
    heroDescription: 'Thoughtful services for teams building for the future.',
    ctaLabel: 'Explore services',
    aboutTitle: 'Built with intention',
    aboutDescription: 'A small team helping ambitious people do their best work.',
    services: ['Brand strategy', 'Digital experiences'],
    testimonials: ['The process was clear from day one.'],
    products: [{ name: 'Starter kit', price: '$48' }],
    portfolioItems: ['Northstar identity'],
  },
}

const makeRequest = (body, signal, headers = {}) =>
  new Request('https://builder.test/api/generate', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal,
  })

const sseResponse = (events) =>
  new Response(
    events.map(({ event = 'message', data }) => `event: ${event}\ndata: ${data === '[DONE]' ? data : JSON.stringify(data)}\n\n`).join(''),
    { headers: { 'content-type': 'text/event-stream' } },
  )

const openAIEvents = (text) => [
  { data: { type: 'response.output_text.delta', delta: text } },
  { data: { type: 'response.completed' } },
  { data: '[DONE]' },
]

const anthropicEvents = (text) => [
  {
    event: 'content_block_delta',
    data: {
      type: 'content_block_delta',
      delta: { type: 'text_delta', text },
    },
  },
  { event: 'message_stop', data: { type: 'message_stop' } },
]

const mockOpenAI = (events, output = JSON.stringify(generatedDocument)) =>
  async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses')
    assert.equal(init.headers.authorization, 'Bearer unit-test-key')
    const body = JSON.parse(init.body)
    events.push({ type: 'openai', model: body.model })
    return sseResponse(openAIEvents(output))
  }

const mockAnthropic = (events, onCall) =>
  async (url, init) => {
    assert.equal(url, 'https://api.anthropic.com/v1/messages')
    assert.equal(init.headers['x-api-key'], 'unit-test-key')
    assert.equal(JSON.parse(init.body).stream, true)
    const body = JSON.parse(init.body)
    const callType = body.system.includes('implementation plan')
      ? 'plan'
      : body.system.includes('Review the generated')
        ? 'review'
        : 'anthropic-generation'
    events.push({ type: callType })
    return sseResponse(
      anthropicEvents(onCall?.(callType, body) ??
        (callType === 'plan'
          ? 'Create a responsive business site.'
          : callType === 'review'
            ? '{"approved":true,"feedback":"Complete."}'
            : JSON.stringify(generatedDocument))),
    )
  }

const testEnv = (overrides = {}) => ({
  OPENAI_API_KEY: 'unit-test-key',
  ANTHROPIC_API_KEY: 'unit-test-key',
  ...overrides,
})

const readAll = async (response) => {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return text
    text += decoder.decode(value, { stream: true })
  }
}

test('requires a configured provider and never returns a fake live success', async () => {
  let calls = 0
  const response = await handleGenerate(
    makeRequest({ prompt: 'Build a business website', currentDocument: null }),
    {},
    async () => {
      calls += 1
      return Response.json({})
    },
  )

  assert.equal(response.status, 503)
  assert.equal((await response.json()).error.code, 'PROVIDERS_NOT_CONFIGURED')
  assert.equal(calls, 0)
})

test('validates request size and prompt before invoking providers', async () => {
  const events = []
  const env = testEnv()
  const fetcher = mockAnthropic(events)
  const longPrompt = await handleGenerate(
    makeRequest({ prompt: 'x'.repeat(4_001), currentDocument: null }),
    env,
    fetcher,
  )
  const oversized = await handleGenerate(
    new Request('https://builder.test/api/generate', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'content-length': '24001',
      },
      body: '{}',
    }),
    env,
    fetcher,
  )

  assert.equal(longPrompt.status, 400)
  assert.equal(oversized.status, 413)
  assert.deepEqual(events, [])
})

test('rejects cross-origin browser requests before contacting providers', async () => {
  const events = []
  const request = makeRequest(
    { prompt: 'Build a website', currentDocument: null },
    undefined,
    { origin: 'https://other.example' },
  )
  const response = await handleGenerate(
    request,
    testEnv(),
    mockAnthropic(events),
  )

  assert.equal(response.status, 403)
  assert.deepEqual(events, [])
})

test('streams a validated GPT-6.2 Sol result after Claude planning and review', async () => {
  const events = []
  const response = await handleGenerate(
    makeRequest({
      prompt: 'Build a business website for Northstar Studio',
      currentDocument: null,
    }),
    testEnv(),
    async (url, init) =>
      url === 'https://api.openai.com/v1/responses'
        ? mockOpenAI(events)(url, init)
        : mockAnthropic(events)(url, init),
  )
  const text = await readAll(response)
  const completion = text
    .split('\n\n')
    .find((frame) => frame.startsWith('event: complete'))
  const result = JSON.parse(completion.split('\n').find((line) => line.startsWith('data:')).slice(5))

  assert.equal(response.headers.get('content-type'), 'text/event-stream; charset=utf-8')
  assert.deepEqual(events.map((event) => event.type), ['plan', 'openai', 'review'])
  assert.equal(events.find((event) => event.type === 'openai').model, 'gpt-6.2-sol')
  assert.equal(result.ok, true)
  assert.equal(result.provider, 'openai')
  assert.equal(result.reviewedBy, 'anthropic')
  assert.deepEqual(result.fallbacks, [])
  assert.equal(result.document.title, 'Northstar Studio')
  assert.match(result.assistantMessage, /no deployment or publishing has occurred/i)
  assert.match(text, /event: chunk/)
})

test('honors configured provider endpoint, model, and provider order', async () => {
  let called = false
  const response = await handleGenerate(
    makeRequest({ prompt: 'Build a website', currentDocument: null }),
    testEnv({
      ANTHROPIC_API_KEY: undefined,
      OPENAI_API_ENDPOINT: 'https://mock-provider.test/responses',
      OPENAI_MODEL: 'mock-model',
      GENERATION_PROVIDER_ORDER: 'openai',
    }),
    async (url, init) => {
      called = true
      assert.equal(url, 'https://mock-provider.test/responses')
      assert.equal(JSON.parse(init.body).model, 'mock-model')
      return sseResponse(openAIEvents(JSON.stringify(generatedDocument)))
    },
  )
  const text = await readAll(response)
  assert.equal(called, true)
  assert.match(text, /"provider":"openai"/)
  assert.doesNotMatch(text, /"reviewedBy"/)
})

test('falls through to Claude when the primary OpenAI provider fails', async () => {
  const events = []
  const fetcher = async (url, init) => {
    if (url === 'https://api.openai.com/v1/responses') {
      events.push({ type: 'openai-failed' })
      return new Response('untrusted provider details', { status: 503 })
    }
    return mockAnthropic(events)(url, init)
  }
  const response = await handleGenerate(
    makeRequest({ prompt: 'Build a business website', currentDocument: null }),
    testEnv(),
    fetcher,
  )
  const text = await readAll(response)
  const completion = text
    .split('\n\n')
    .find((frame) => frame.startsWith('event: complete'))
  const result = JSON.parse(completion.split('\n').find((line) => line.startsWith('data:')).slice(5))

  assert.deepEqual(events.map((event) => event.type), [
    'plan',
    'openai-failed',
    'anthropic-generation',
  ])
  assert.equal(result.provider, 'anthropic')
  assert.deepEqual(result.fallbacks, ['openai'])
  assert.equal(text.includes('untrusted provider details'), false)
})

test('falls back to the supported Workers AI model after invalid OpenAI output', async () => {
  const events = []
  const env = testEnv({
    ANTHROPIC_API_KEY: undefined,
    GENERATION_PROVIDER_ORDER: 'openai,workers-ai',
    AI: {
      run: async (model, input) => {
        events.push({ type: 'workers-ai', model, stream: input.stream })
        return sseResponse([
          { data: { response: JSON.stringify(generatedDocument) } },
          { data: '[DONE]' },
        ])
      },
    },
  })
  const fetcher = async (url, init) => mockOpenAI(events, '{"invalid":true}')(url, init)
  const response = await handleGenerate(
    makeRequest({ prompt: 'Build a business website', currentDocument: null }),
    env,
    fetcher,
  )
  const text = await readAll(response)
  const completion = text
    .split('\n\n')
    .find((frame) => frame.startsWith('event: complete'))
  const result = JSON.parse(completion.split('\n').find((line) => line.startsWith('data:')).slice(5))

  assert.deepEqual(events.map((event) => event.type), ['openai', 'workers-ai'])
  assert.equal(events[1].model, '@cf/openai/gpt-oss-120b')
  assert.equal(events[1].stream, true)
  assert.equal(result.provider, 'workers-ai')
  assert.deepEqual(result.fallbacks, ['openai'])
  assert.equal(result.document.title, 'Northstar Studio')
})

test('provider configuration errors do not expose credentials or upstream bodies', async () => {
  const env = testEnv({ ANTHROPIC_API_KEY: undefined })
  const response = await handleGenerate(
    makeRequest({ prompt: 'Build a store website', currentDocument: null }),
    env,
    async () => new Response('unit-test-key provider failure', { status: 401 }),
  )
  const text = await response.text()

  assert.equal(response.status, 200)
  assert.match(text, /event: error/)
  assert.equal(text.includes('unit-test-key'), false)
  assert.equal(text.includes('provider failure'), false)
})

test('worker generation respects cancellation without emitting a successful document', async () => {
  const controller = new AbortController()
  const events = []
  const response = await handleGenerate(
    makeRequest(
      { prompt: 'Build a business website', currentDocument: null },
      controller.signal,
    ),
    testEnv({ ANTHROPIC_API_KEY: undefined }),
    async (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener(
          'abort',
          () => {
            events.push('aborted')
            reject(new DOMException('Aborted', 'AbortError'))
          },
          { once: true },
        )
      }),
  )
  const reader = response.body.getReader()
  await reader.read()
  controller.abort()
  await new Promise((resolve) => setTimeout(resolve, 0))
  await reader.cancel()

  assert.deepEqual(events, ['aborted'])
})

test('frontend SSE consumer only commits the final complete document', async () => {
  const result = {
    ok: true,
    mode: 'live',
    provider: 'openai',
    fallbacks: [],
    assistantMessage: 'Website draft is ready.',
    document: {
      id: 'doc-1',
      ...generatedDocument,
    },
  }
  const statuses = []
  const chunks = []
  const completions = []
  const outcome = await consumeGenerationStream(
    sseResponse([
      { event: 'status', data: { status: 'generating', progress: 35, label: 'Generating' } },
      { event: 'chunk', data: { text: 'Website draft ' } },
      { event: 'complete', data: result },
    ]),
    {
      onStatus: (status) => statuses.push(status),
      onChunk: (chunk) => chunks.push(chunk),
      onComplete: (complete) => completions.push(complete),
      onError: (error) => assert.fail(error.message),
    },
  )

  assert.equal(outcome, 'complete')
  assert.equal(statuses.length, 1)
  assert.deepEqual(chunks, ['Website draft '])
  assert.equal(completions[0].document.title, 'Northstar Studio')
})

test('frontend SSE consumer stops reading and never commits when cancelled', async () => {
  const controller = new AbortController()
  let streamCancelled = false
  const response = new Response(
    new ReadableStream({
      start(streamController) {
        streamController.enqueue(
          new TextEncoder().encode(
            'event: status\ndata: {"status":"generating","progress":35,"label":"Generating"}\n\n',
          ),
        )
      },
      cancel() {
        streamCancelled = true
      },
    }),
  )
  const completed = []
  const consuming = consumeGenerationStream(
    response,
    {
      onStatus: () => controller.abort(),
      onChunk: () => undefined,
      onComplete: (result) => completed.push(result),
      onError: () => undefined,
    },
    controller.signal,
  )

  await assert.rejects(consuming, { name: 'AbortError' })
  assert.equal(streamCancelled, true)
  assert.deepEqual(completed, [])
})

test('renders demonstration content as escaped markup in the isolated preview', () => {
  const document = {
    ...generatedDocument,
    title: 'Studio <script>alert(1)</script>',
    accent: 'red; background:url(https://attacker.invalid)',
    content: {
      ...generatedDocument.content,
      heroTitle: 'Build <img src=x onerror=alert(1)>',
    },
  }
  const html = renderDemoWebsite(document, 'home')

  assert.match(html, /Studio &lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  assert.match(html, /Build &lt;img src=x onerror=alert\(1\)&gt;/)
  assert.doesNotMatch(html, /--accent:red; background:url/)
  assert.match(html, /Content-Security-Policy/)
  assert.match(html, /href="#services"/)
})
