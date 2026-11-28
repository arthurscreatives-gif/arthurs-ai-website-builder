import type {
  PreviewState,
  WebsiteDocument,
  WebsiteTemplateId,
} from '../types/preview'

export type PreviewPromptResult = {
  handled: boolean
  document?: WebsiteDocument
  message: string
}

const pagesForTemplate = (
  templateId: WebsiteTemplateId,
): WebsiteDocument['pages'] => {
  if (templateId === 'store') {
    return [
      { id: 'home', title: 'Home', path: '/home' },
      { id: 'products', title: 'Products', path: '/products' },
      { id: 'about', title: 'About', path: '/about' },
      { id: 'contact', title: 'Contact', path: '/contact' },
    ]
  }
  if (templateId === 'portfolio') {
    return [
      { id: 'home', title: 'Home', path: '/home' },
      { id: 'portfolio', title: 'Portfolio', path: '/portfolio' },
      { id: 'about', title: 'About', path: '/about' },
      { id: 'contact', title: 'Contact', path: '/contact' },
    ]
  }
  return [
    { id: 'home', title: 'Home', path: '/home' },
    { id: 'about', title: 'About', path: '/about' },
    { id: 'services', title: 'Services', path: '/services' },
    { id: 'contact', title: 'Contact', path: '/contact' },
  ]
}

const documentForTemplate = (
  templateId: WebsiteTemplateId,
  accent = '#007BFF',
): WebsiteDocument => {
  const titles: Record<WebsiteTemplateId, string> = {
    business: 'North & Finch',
    store: 'Atelier Goods',
    portfolio: 'Mira Creative',
  }
  return {
    id: `${templateId}-demo`,
    templateId,
    title: titles[templateId],
    accent,
    pages: pagesForTemplate(templateId),
  }
}

const templateFromPrompt = (prompt: string): WebsiteTemplateId | null => {
  const text = prompt.toLowerCase()
  if (/e-?commerce|store|shop|products|product cards/.test(text)) return 'store'
  if (/portfolio|creative|gallery|designer/.test(text)) return 'portfolio'
  if (/business|company|professional|header|website|footer|mobile|hero/.test(text)) {
    return 'business'
  }
  return null
}

const accentFromPrompt = (prompt: string, fallback: string) => {
  const text = prompt.toLowerCase()
  if (/green|emerald|sage/.test(text)) return '#2F7D66'
  if (/purple|violet|lavender/.test(text)) return '#7568C9'
  if (/gold|amber|antique/.test(text)) return '#C9A568'
  if (/coral|orange|red/.test(text)) return '#E77A61'
  if (/blue|navy/.test(text)) return '#007BFF'
  return fallback
}

export const mockPreviewService = {
  resolvePrompt: (
    prompt: string,
    current: PreviewState,
  ): PreviewPromptResult => {
    const templateId = templateFromPrompt(prompt)
    if (!templateId) {
      return {
        handled: false,
        message:
          'Demonstration mode does not support that request yet. Try a business, e-commerce, or portfolio prompt.',
      }
    }

    let nextDocument: WebsiteDocument
    if (/change the (color|colour)|color scheme|green|purple|gold|coral|blue/.test(prompt.toLowerCase())) {
      const baseTemplate = current.document?.templateId ?? templateId
      nextDocument = documentForTemplate(
        baseTemplate,
        accentFromPrompt(prompt, current.document?.accent ?? '#007BFF'),
      )
    } else {
      nextDocument = documentForTemplate(templateId)
    }

    if (/add a new page|new page|page/.test(prompt.toLowerCase())) {
      const extraId = 'insights'
      if (!nextDocument.pages.some((page) => page.id === extraId)) {
        nextDocument = {
          ...nextDocument,
          pages: [
            ...nextDocument.pages,
            { id: extraId, title: 'Insights', path: '/insights' },
          ],
        }
      }
    }

    return {
      handled: true,
      document: nextDocument,
      message: `${nextDocument.title} demonstration preview is ready.`,
    }
  },
}
