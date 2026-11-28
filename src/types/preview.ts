export type WebsiteTemplateId = 'business' | 'store' | 'portfolio'

export type WebsitePage = {
  id: string
  title: string
  path: string
}

export type WebsiteDocument = {
  id: string
  templateId: WebsiteTemplateId
  title: string
  accent: string
  pages: WebsitePage[]
  content?: import('./generation').GeneratedWebsiteContent
}

export type PreviewDevice = 'desktop' | 'tablet' | 'mobile'

export type PreviewStatus =
  | 'no-website'
  | 'loading'
  | 'preparing'
  | 'ready'
  | 'unavailable'
  | 'error'
  | 'refreshing'

export type PreviewState = {
  status: PreviewStatus
  document: WebsiteDocument | null
  activePage: string
  device: PreviewDevice
  errorMessage?: string
}
