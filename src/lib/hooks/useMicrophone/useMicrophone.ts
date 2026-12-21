import { useCallback, useEffect, useRef, useState } from 'react'

export interface Microphone {
  /** The live microphone stream, or null while stopped. */
  stream: MediaStream | null
  active: boolean
  /** Why the last `start()` failed, in plain words. */
  error: string | null
  /** Asks for the microphone. Call it from a click: browsers require a user gesture. */
  start: () => Promise<void>
  /** Releases the microphone. Also happens on unmount. */
  stop: () => void
}

/** Asks for the microphone on `start()` and hands back its stream. */
export function useMicrophone(): Microphone {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setStream(null)
  }, [])

  const start = useCallback(async () => {
    setError(null)
    try {
      const next = await navigator.mediaDevices.getUserMedia({ audio: true })
      // A second start() replaces the first stream instead of leaking it.
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = next
      setStream(next)
    } catch (cause) {
      setError(
        cause instanceof Error && cause.name === 'NotAllowedError'
          ? 'Microphone access was blocked.'
          : 'No microphone available.',
      )
    }
  }, [])

  useEffect(() => stop, [stop])

  return { stream, active: stream !== null, error, start, stop }
}
