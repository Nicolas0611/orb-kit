import './Stage.css'
import { ORB_STATES, Orb, type OrbState } from '../../../lib/index.js'
import { AGENT_NAME, STATE_COPY } from '../../constants/copy.js'
import type { OrbLook } from '../../types/playground.js'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js'

export interface StageProps {
  look: OrbLook
  shadow: boolean
  interactive: boolean
  waveLength: number
  /** The call timer, as mm:ss. */
  clock: string
  onStateChange: (state: OrbState) => void
}

const STATE_OPTIONS = ORB_STATES.map((state) => ({ value: state, label: STATE_COPY[state].label }))

/** The mock "front desk agent" card that shows the orb in context. */
export function Stage({ look, shadow, interactive, waveLength, clock, onStateChange }: StageProps) {
  const copy = STATE_COPY[look.state]
  return (
    <main className="card stage">
      <div className="stage-head">
        <div>
          <h2>Front desk agent</h2>
          <p>Harbour Street Clinic, line 2</p>
        </div>
        <p className="status">
          <span className="status-dot" aria-hidden="true" />
          On a call, <span className="tabular">{clock}</span>
        </p>
      </div>

      <div className="stage-body">
        <div className="stage-orb">
          <Orb
            size="clamp(200px, 30vw, 310px)"
            {...look}
            shadow={shadow}
            interactive={interactive}
            waveLength={waveLength}
          />
        </div>

        <div className="stage-copy">
          <p className="eyebrow">{AGENT_NAME} is</p>
          <div key={look.state} className="swap" aria-live="polite">
            <h1>{copy.label}</h1>
            <p className="line">{copy.line}</p>
          </div>
          <SegmentedControl label="Agent state" options={STATE_OPTIONS} value={look.state} onChange={onStateChange} />
        </div>
      </div>

      <div className="stage-foot">
        <div className="foot-agent">
          <Orb size={40} {...look} shadow={false} interactive={false} aria-hidden="true" />
          <p>
            <strong>{AGENT_NAME}</strong> has booked 41 visits today
          </p>
        </div>
        <div className="foot-actions">
          <button type="button" className="button outline">
            Take over
          </button>
          <button type="button" className="button solid">
            End call
          </button>
        </div>
      </div>
    </main>
  )
}
