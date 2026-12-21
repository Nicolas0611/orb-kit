import { useRef } from 'react'
import { primaryColor } from '../../core/color/color.js'
import { useLatestRef } from '../../hooks/useLatestRef/useLatestRef.js'
import { useOrbColors } from '../../hooks/useOrbColors/useOrbColors.js'
import { useOrbRenderer } from '../../hooks/useOrbRenderer/useOrbRenderer.js'
import type { OrbLiveProps } from '../../types/orb.js'
import { fallbackStyle, hostStyle } from './Orb.styles.js'
import type { OrbProps } from './Orb.types.js'

/**
 * A voice agent orb: a glass shape with folded silk ribbons inside that move
 * with the agent's state and voice. Drawn by one WebGL fragment shader;
 * falls back to a flat CSS gradient where WebGL is unavailable.
 */
export function Orb({
  state = 'idle',
  theme = 'dark',
  shape = 'sphere',
  colors,
  level,
  size = 320,
  shadow = true,
  paused = false,
  interactive = true,
  waveLength = 1,
  className,
  style,
  ...rest
}: OrbProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const rgb = useOrbColors(colors)
  const live = useLatestRef<OrbLiveProps>({ state, theme, shape, rgb, level, shadow, paused, interactive, waveLength })
  const { failed } = useOrbRenderer(hostRef, live)

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={`Voice agent orb, ${state}`}
      data-state={state}
      data-shape={shape}
      className={className}
      style={{
        ...hostStyle(size, interactive),
        ...(failed ? fallbackStyle(primaryColor(colors), theme, shape) : null),
        ...style,
      }}
      {...rest}
    />
  )
}
