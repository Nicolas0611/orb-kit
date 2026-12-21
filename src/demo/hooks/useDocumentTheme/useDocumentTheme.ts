import { useEffect } from 'react'
import type { OrbTheme } from '../../../lib/index.js'

/** Puts the theme on <html data-theme>, which switches the page's colour tokens. */
export function useDocumentTheme(theme: OrbTheme): void {
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
}
