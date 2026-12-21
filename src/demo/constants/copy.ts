import type { OrbColors, OrbShape, OrbState } from '../../lib/index.js'

/** The voice agent's name, shown in the card. */
export const AGENT_NAME = 'Nova'

/** The headline and the line under it for each state. */
export const STATE_COPY: Record<OrbState, { label: string; line: string }> = {
  listening: { label: 'Listening', line: 'The caller is asking to move a Thursday appointment.' },
  thinking: { label: 'Thinking', line: 'Checking Friday openings with the same clinician.' },
  speaking: { label: 'Speaking', line: 'Offering Friday at 10:30 and confirming by text.' },
  idle: { label: 'Idle', line: 'Line 2 is quiet. Waiting for the next call.' },
}

export const SHAPE_LABELS: Record<OrbShape, string> = {
  sphere: 'Sphere',
  pyramid: 'Pyramid',
  pill: 'Pill',
  blob: 'Blob',
  squircle: 'Squircle',
}

export const COLOR_FIELDS: { key: keyof Required<OrbColors>; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'highlight', label: 'Highlight' },
]

/** Seconds already on the call when the page opens. */
export const CALL_STARTED_SECONDS_AGO = 134
