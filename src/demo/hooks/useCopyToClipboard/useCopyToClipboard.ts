import { useCallback, useEffect, useRef, useState } from 'react'

export interface CopyToClipboard {
  /** True for a moment after a successful copy. */
  copied: boolean
  copy: (text: string) => Promise<void>
}

/** Copies text to the clipboard and flags success for `resetAfterMs`. */
export function useCopyToClipboard(resetAfterMs = 1600): CopyToClipboard {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), resetAfterMs)
      } catch {
        setCopied(false)
      }
    },
    [resetAfterMs],
  )

  return { copied, copy }
}
