import { HeaderActions } from './HeaderActions'
import { ProjectSelector } from './ProjectSelector'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'
import { WorkspaceTabs } from './WorkspaceTabs'

type WorkspaceTab = 'Preview' | 'Code' | 'Files'

type BuilderHeaderProps = {
  projectName: string
  onProjectNameChange: (name: string) => void
  activeTab: WorkspaceTab
  onTabChange: (tab: WorkspaceTab) => void
  theme: 'light' | 'dark'
  onThemeChange: (theme: 'light' | 'dark') => void
}

export function BuilderHeader({
  projectName,
  onProjectNameChange,
  activeTab,
  onTabChange,
  theme,
  onThemeChange,
}: BuilderHeaderProps) {
  return (
    <header className="builder-header">
      <div className="header-left">
        <ProjectSelector
          projectName={projectName}
          onProjectNameChange={onProjectNameChange}
        />
      </div>

      <div className="header-center">
        <WorkspaceTabs activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      <div className="header-right">
        <HeaderActions />
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
        <UserMenu />
      </div>
    </header>
  )
}
