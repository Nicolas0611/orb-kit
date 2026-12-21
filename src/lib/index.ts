// The public API of orb-kit. Everything a user can import is listed here;
// anything not exported from this file is internal and may change.

export { Orb } from './components/Orb/Orb.js'
export type { OrbProps } from './components/Orb/Orb.types.js'
export type { OrbColors, OrbLevel, OrbShape, OrbState, OrbTheme } from './types/orb.js'
export { ORB_SHAPES } from './core/shape/shape.js'
export { ORB_STATES, STATE_PARAMS, type OrbStateParams } from './core/states/states.js'
export { ORB_PALETTES, type OrbPaletteName } from './constants/palettes.js'
export { useAudioLevel, type AudioLevelOptions } from './hooks/useAudioLevel/useAudioLevel.js'
export { useMicrophone, type Microphone } from './hooks/useMicrophone/useMicrophone.js'
