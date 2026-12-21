import './App.css'
import { ControlPanel } from './components/ControlPanel/ControlPanel.js'
import { Stage } from './components/Stage/Stage.js'
import { TopBar } from './components/TopBar/TopBar.js'
import { CALL_STARTED_SECONDS_AGO } from './constants/copy.js'
import { useCallClock } from './hooks/useCallClock/useCallClock.js'
import { useDocumentTheme } from './hooks/useDocumentTheme/useDocumentTheme.js'
import { usePlayground } from './hooks/usePlayground/usePlayground.js'

/** The playground: an orb in a real-looking card, and a panel to change it. */
export function App() {
  const playground = usePlayground()
  const clock = useCallClock(CALL_STARTED_SECONDS_AGO)
  useDocumentTheme(playground.look.theme)

  return (
    <div className="page">
      <div className="shell">
        <TopBar look={playground.look} onToggleTheme={playground.toggleTheme} />
        <Stage
          look={playground.look}
          shadow={playground.shadow}
          interactive={playground.stir}
          waveLength={playground.waveLength}
          clock={clock}
          onStateChange={playground.setState}
        />
        <ControlPanel playground={playground} />
      </div>
    </div>
  )
}
