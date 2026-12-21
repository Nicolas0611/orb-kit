import { useEffect, useState } from 'react'
import { formatClock } from '../../utils/formatClock/formatClock.js'

/** A call timer that ticks every second from `startAt` seconds, as mm:ss. */
export function useCallClock(startAt: number): string {
  const [seconds, setSeconds] = useState(startAt)
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [])
  return formatClock(seconds)
}
