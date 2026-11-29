import { useEffect, useState } from 'react'

// Touch or mouse? Asks how the visitor points, not how wide the screen is
// (a touch laptop used with a trackpad counts as mouse; a tablet counts as touch).
const COARSE = '(pointer: coarse)', NO_HOVER = '(hover: none)'
export const isTouch = () => typeof matchMedia === 'function' && (matchMedia(COARSE).matches || matchMedia(NO_HOVER).matches)

/** true on touch screens; updates when a mouse is plugged in, the tablet is rotated or the window resized. */
export function useTouch() {
  const [touch, setTouch] = useState(isTouch)
  useEffect(() => {
    const on = () => setTouch(isTouch())
    const mqs = typeof matchMedia === 'function' ? [matchMedia(COARSE), matchMedia(NO_HOVER)] : []
    // old Safari only knows addListener
    for (const m of mqs) m.addEventListener ? m.addEventListener('change', on) : m.addListener?.(on)
    window.addEventListener('resize', on)
    window.addEventListener('orientationchange', on)
    return () => {
      for (const m of mqs) m.removeEventListener ? m.removeEventListener('change', on) : m.removeListener?.(on)
      window.removeEventListener('resize', on)
      window.removeEventListener('orientationchange', on)
    }
  }, [])
  return touch
}

/** The right words for the visitor's device. */
export const verbs = (touch) => touch
  ? { act: 'Tap', look: 'Drag or swipe to look all around.' }
  : { act: 'Click', look: 'Click and drag to look all around.' }
