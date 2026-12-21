import { useCallback, useEffect, useRef } from 'react'
import { levelFromSamples } from '../../core/audio/levelFromSamples.js'
import { useLatestRef } from '../useLatestRef/useLatestRef.js'

export interface AudioLevelOptions {
  /** How hard quiet audio is lifted. Raise it for distant or quiet sources. Default 10. */
  gain?: number
}

/**
 * Measures the loudness of a MediaStream (microphone, WebRTC track, or the
 * stream of a playing voice) and returns a getter for `<Orb level={...} />`.
 *
 * The getter is read once per frame by the orb, so React never re-renders
 * for audio. It returns 0 while there is no stream.
 */
export function useAudioLevel(stream: MediaStream | null, { gain = 10 }: AudioLevelOptions = {}): () => number {
  const analyserRef = useRef<AnalyserNode | null>(null)
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null)
  const gainRef = useLatestRef(gain)

  useEffect(() => {
    if (!stream) return
    const AudioCtx: typeof AudioContext =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const context = new AudioCtx()
    const source = context.createMediaStreamSource(stream)
    const analyser = context.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.5
    source.connect(analyser)
    analyserRef.current = analyser
    bufferRef.current = new Float32Array(analyser.fftSize)
    void context.resume()

    return () => {
      analyserRef.current = null
      source.disconnect()
      void context.close()
    }
  }, [stream])

  return useCallback(() => {
    const analyser = analyserRef.current
    const buffer = bufferRef.current
    if (!analyser || !buffer) return 0
    analyser.getFloatTimeDomainData(buffer)
    return levelFromSamples(buffer, gainRef.current)
  }, [gainRef])
}
