/** Calls `onWidth` now and whenever the element's width changes. Returns a function that stops watching. */
export function observeWidth(element: HTMLElement, onWidth: (width: number) => void): () => void {
  onWidth(element.clientWidth)
  const observer = new ResizeObserver(() => onWidth(element.clientWidth))
  observer.observe(element)
  return () => observer.disconnect()
}
