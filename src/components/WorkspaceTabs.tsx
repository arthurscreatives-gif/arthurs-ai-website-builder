type WorkspaceTab = 'Preview' | 'Code' | 'Files'

type WorkspaceTabsProps = {
  activeTab: WorkspaceTab
  onTabChange: (tab: WorkspaceTab) => void
}

const tabs: WorkspaceTab[] = ['Preview', 'Code', 'Files']

export function WorkspaceTabs({
  activeTab,
  onTabChange,
}: WorkspaceTabsProps) {
  return (
    <nav className="workspace-tabs" aria-label="Workspace">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          className={activeTab === tab ? 'workspace-tab active' : 'workspace-tab'}
          aria-current={activeTab === tab ? 'page' : undefined}
          onClick={() => onTabChange(tab)}
        >
          {tab}
        </button>
      ))}
    </nav>
  )
}
