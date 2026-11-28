import { Moon, Sun } from 'lucide-react'

type ThemeToggleProps = {
  theme: 'light' | 'dark'
  onThemeChange: (theme: 'light' | 'dark') => void
}

export function ThemeToggle({ theme, onThemeChange }: ThemeToggleProps) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      className="theme-toggle"
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      aria-label={`Switch to ${nextTheme} mode`}
      data-tooltip={`Switch to ${nextTheme} mode`}
      onClick={() => onThemeChange(nextTheme)}
    >
      <Sun aria-hidden="true" size={14} />
      <span className={theme === 'dark' ? 'theme-thumb dark' : 'theme-thumb'} />
      <Moon aria-hidden="true" size={14} />
    </button>
  )
}
