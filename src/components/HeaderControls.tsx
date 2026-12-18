import { Globe, Moon, Sun } from 'lucide-react'
import { useApp } from '../context/AppContext'

/** Icon-only language and theme switches, shared by the public header, admin header and login. */
export function HeaderControls({ onDark = false }: { onDark?: boolean }) {
  const { toggleLang, theme, toggleTheme } = useApp()
  const dark = theme === 'dark'
  const btn = `grid size-10 place-items-center rounded-md border transition-colors ${
    onDark ? 'border-on-deep/25 text-on-deep hover:bg-on-deep/10' : 'border-line bg-surface text-heading hover:border-heading'
  }`
  const langLabel = 'Switch Language / تغيير اللغة'
  const themeLabel = dark ? 'Switch to light mode / الوضع الفاتح' : 'Switch to dark mode / الوضع الداكن'
  return (
    <div className="flex items-center gap-2">
      <button onClick={toggleLang} className={btn} title={langLabel} aria-label={langLabel}>
        <Globe size={19} aria-hidden />
      </button>
      <button onClick={toggleTheme} className={btn} title={themeLabel} aria-label={themeLabel} aria-pressed={dark}>
        {dark ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
      </button>
    </div>
  )
}
