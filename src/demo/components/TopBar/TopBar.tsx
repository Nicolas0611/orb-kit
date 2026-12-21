import './TopBar.css'
import { Orb } from '../../../lib/index.js'
import type { OrbLook } from '../../types/playground.js'
import { MoonIcon, SunIcon } from '../icons/icons.js'

export interface TopBarProps {
  look: OrbLook
  onToggleTheme: () => void
}

/** The brand on the left and the theme switch on the right. */
export function TopBar({ look, onToggleTheme }: TopBarProps) {
  const dark = look.theme === 'dark'
  return (
    <header className="topbar">
      <div className="brand">
        <Orb size={28} {...look} shadow={false} interactive={false} aria-hidden="true" />
        <div>
          <strong>Orb Kit</strong>
          <span>A voice agent orb for React and three.js</span>
        </div>
      </div>
      <button
        type="button"
        className="ghost-button"
        onClick={onToggleTheme}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {dark ? <SunIcon /> : <MoonIcon />}
        {dark ? 'Light' : 'Dark'}
      </button>
    </header>
  )
}
