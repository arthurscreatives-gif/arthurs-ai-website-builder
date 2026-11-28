import type {
  WebsiteDocument,
  WebsitePage,
  WebsiteTemplateId,
} from '../src/types/preview'

const VALID_PAGE_IDS = new Set([
  'home',
  'about',
  'services',
  'products',
  'portfolio',
  'contact',
  'insights',
])

export class DocumentValidationError extends Error {
  constructor(message = 'The generated website could not be validated.') {
    super(message)
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const boundedString = (
  value: unknown,
  name: string,
  maxLength: number,
): string => {
  if (
    typeof value !== 'string' ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    throw new DocumentValidationError(`${name} is invalid.`)
  }
  return value.trim()
}

export const parseExistingDocument = (value: unknown): WebsiteDocument => {
  if (
    !isRecord(value) ||
    (value.templateId !== 'business' &&
      value.templateId !== 'store' &&
      value.templateId !== 'portfolio') ||
    typeof value.accent !== 'string' ||
    !/^#[0-9a-fA-F]{6}$/.test(value.accent) ||
    !Array.isArray(value.pages) ||
    value.pages.length < 1 ||
    value.pages.length > 7
  ) {
    throw new DocumentValidationError('The existing website document is invalid.')
  }
  const pages = value.pages.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.id !== 'string' ||
      !VALID_PAGE_IDS.has(item.id) ||
      item.path !== `/${item.id}`
    ) {
      throw new DocumentValidationError('The existing website document is invalid.')
    }
    return {
      id: item.id,
      title: boundedString(item.title, 'Page title', 40),
      path: `/${item.id}`,
    }
  })
  return {
    id: 'existing',
    templateId: value.templateId,
    title: boundedString(value.title, 'Website title', 80),
    accent: value.accent,
    pages,
  }
}

export const parseWebsiteDocument = (value: unknown): WebsiteDocument => {
  if (!isRecord(value)) throw new DocumentValidationError()

  const templateId = value.templateId
  if (
    templateId !== 'business' &&
    templateId !== 'store' &&
    templateId !== 'portfolio'
  ) {
    throw new DocumentValidationError()
  }
  const accent = value.accent
  if (typeof accent !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(accent)) {
    throw new DocumentValidationError()
  }
  if (!Array.isArray(value.pages) || value.pages.length < 1 || value.pages.length > 7) {
    throw new DocumentValidationError()
  }

  const seenPages = new Set<string>()
  const pages: WebsitePage[] = value.pages.map((item) => {
    if (!isRecord(item)) throw new DocumentValidationError()
    const id = item.id
    if (
      typeof id !== 'string' ||
      !VALID_PAGE_IDS.has(id) ||
      seenPages.has(id) ||
      item.path !== `/${id}`
    ) {
      throw new DocumentValidationError()
    }
    seenPages.add(id)
    return {
      id,
      title: boundedString(item.title, 'Page title', 40),
      path: `/${id}`,
    }
  })
  if (!seenPages.has('home')) throw new DocumentValidationError()

  if (!isRecord(value.content)) throw new DocumentValidationError()
  const content = value.content
  const stringList = (
    input: unknown,
    min: number,
    max: number,
    label: string,
  ) => {
    if (!Array.isArray(input) || input.length < min || input.length > max) {
      throw new DocumentValidationError()
    }
    return input.map((item) => boundedString(item, label, 240))
  }
  if (
    !Array.isArray(content.products) ||
    content.products.length < 1 ||
    content.products.length > 6
  ) {
    throw new DocumentValidationError()
  }
  const products = content.products.map((item) => {
    if (!isRecord(item)) throw new DocumentValidationError()
    return {
      name: boundedString(item.name, 'Product name', 80),
      price: boundedString(item.price, 'Product price', 40),
    }
  })

  return {
    id: crypto.randomUUID(),
    templateId: templateId as WebsiteTemplateId,
    title: boundedString(value.title, 'Website title', 80),
    accent,
    pages,
    content: {
      tagline: boundedString(content.tagline, 'Tagline', 100),
      heroTitle: boundedString(content.heroTitle, 'Hero title', 140),
      heroDescription: boundedString(content.heroDescription, 'Hero description', 360),
      ctaLabel: boundedString(content.ctaLabel, 'Button label', 48),
      aboutTitle: boundedString(content.aboutTitle, 'About title', 120),
      aboutDescription: boundedString(content.aboutDescription, 'About description', 360),
      services: stringList(content.services, 1, 4, 'Service'),
      testimonials: stringList(content.testimonials, 1, 3, 'Testimonial'),
      products,
      portfolioItems: stringList(content.portfolioItems, 1, 6, 'Portfolio item'),
    },
  }
}

export const parseJsonObject = (text: string): unknown => {
  const normalized = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')
  const start = normalized.indexOf('{')
  const end = normalized.lastIndexOf('}')
  if (start < 0 || end <= start) throw new DocumentValidationError()
  try {
    return JSON.parse(normalized.slice(start, end + 1)) as unknown
  } catch {
    throw new DocumentValidationError()
  }
}
