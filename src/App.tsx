import { useEffect, useState } from 'react'
import { BuilderHeader } from './components/BuilderHeader'
import { ConversationPanel } from './components/ConversationPanel'
import { PreviewWorkspace } from './components/PreviewWorkspace'
import type { PreviewState, WebsiteDocument } from './types/preview'

type WorkspaceTab = 'Preview' | 'Code' | 'Files'

const PROJECT_STORAGE_KEY = 'arthurs-project-name'
const THEME_STORAGE_KEY = 'arthurs-builder-theme'

function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('Preview')
  const [projectName, setProjectName] = useState(
    () => localStorage.getItem(PROJECT_STORAGE_KEY) ?? 'Arthur’s Website',
  )
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (localStorage.getItem(THEME_STORAGE_KEY) as 'light' | 'dark') ?? 'dark',
  )
  const [preview, setPreview] = useState<PreviewState>(() => {
    const projectKey = `arthurs-preview:${localStorage.getItem(PROJECT_STORAGE_KEY) ?? 'Arthur’s Website'}`
    const saved = localStorage.getItem(projectKey)
    if (saved) {
      try {
        return JSON.parse(saved) as PreviewState
      } catch {
        // Fall through to the empty preview state.
      }
    }
    return {
      status: 'no-website',
      document: null,
      activePage: 'home',
      device: 'desktop',
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const updateProjectName = (nextName: string) => {
    const name = nextName.trim() || 'Untitled project'
    setProjectName(name)
    localStorage.setItem(PROJECT_STORAGE_KEY, name)
    const projectKey = `arthurs-preview:${name}`
    const saved = localStorage.getItem(projectKey)
    if (saved) {
      try {
        setPreview(JSON.parse(saved) as PreviewState)
        return
      } catch {
        // Fall through to an empty preview for invalid state.
      }
    }
    setPreview({
      status: 'no-website',
      document: null,
      activePage: 'home',
      device: 'desktop',
    })
  }

  const handleWebsiteGenerated = (document: WebsiteDocument) => {
    setPreview((current) => ({
      ...current,
      status: 'loading',
      errorMessage: undefined,
    }))
    window.setTimeout(() => {
      setPreview((current) => ({ ...current, status: 'preparing' }))
    }, 280)
    window.setTimeout(() => {
      setPreview((current) => {
        return {
          ...current,
          status: 'ready',
          document,
          activePage: 'home',
          errorMessage: undefined,
        }
      })
    }, 850)
  }

  return (
    <main className="builder-app">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <BuilderHeader
        projectName={projectName}
        onProjectNameChange={updateProjectName}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onThemeChange={setTheme}
      />

      <div className="workspace-layout" id="main-content">
        <ConversationPanel
          currentDocument={preview.document}
          onWebsiteGenerated={handleWebsiteGenerated}
        />
        <section className="workspace" aria-live="polite">
          {activeTab === 'Preview' && (
            <PreviewWorkspace
              preview={preview}
              onPreviewChange={setPreview}
              projectName={projectName}
            />
          )}
          {activeTab === 'Code' && (
            <div className="workspace-placeholder">
              <span>Code Workspace</span>
              <h1>Code editing arrives in a later stage.</h1>
              <p>Preview and project controls remain available in the toolbar.</p>
            </div>
          )}
          {activeTab === 'Files' && (
            <div className="workspace-placeholder">
              <span>Project Files</span>
              <h1>File management arrives in a later stage.</h1>
              <p>Preview and project controls remain available in the toolbar.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
