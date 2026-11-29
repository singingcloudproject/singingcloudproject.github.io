import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { isTouch, useTouch, verbs } from '../lib/input.js'
import { chime } from '../lib/sound.js'

/* The little singing cloud that travels with the visitor and talks in XP-style balloon tips. */

const EVENT = 'scp:cloud-say'
/** Make the companion say something from anywhere on the site. */
export function say(text, { sound = true } = {}) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { text, sound } }))
}

// (the home page line comes from the hero, once the 360° scene has loaded)
const ROUTE_LINES = [
  [/^\/services\//, () => 'This is one of the three things I do best. Like it? Send me a message below.'],
  [/^\/work/, (act) => `Everything here was made in the clouds. ${act} any piece to see it big.`],
  [/^\/contact/, () => 'Write me a few lines. I’ll make sure it reaches the studio.'],
]

export default function Companion() {
  const { pathname } = useLocation()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const timer = useRef()
  const v = verbs(useTouch())

  const show = (t, sound = true) => {
    setText(t); setOpen(true)
    if (sound) chime()
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(false), Math.max(6000, t.length * 90))
  }

  useEffect(() => {
    const on = (e) => show(e.detail.text, e.detail.sound)
    window.addEventListener(EVENT, on)
    return () => { window.removeEventListener(EVENT, on); clearTimeout(timer.current) }
  }, [])

  useEffect(() => {
    const line = ROUTE_LINES.find(([re]) => re.test(pathname))?.[1]
    if (!line) return
    const t = setTimeout(() => show(line(verbs(isTouch()).act), false), pathname === '/' ? 900 : 700)
    return () => clearTimeout(t)
  }, [pathname])

  // on the home page, chat about the services when they scroll into view
  useEffect(() => {
    if (pathname !== '/') return
    const el = document.getElementById('services')
    if (!el) return
    let said = false
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !said) { said = true; show(`These three are what I build. ${verbs(isTouch()).act} one to see more.`, false) }
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [pathname])

  return (
    <div className="companion pointer-events-none fixed bottom-[92px] left-3 z-[45] md:bottom-6 md:left-6">
      {/* the live region stays in the page so screen readers hear every new line */}
      <div role="status" aria-live="polite" className="absolute bottom-[62px] left-1 w-[min(78vw,290px)] md:bottom-[96px]">
        <AnimatePresence>
          {open && text && (
            <motion.div key={text} className="xp-balloon pointer-events-none !relative" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.6 } }} transition={{ duration: 0.25 }}>
              <button type="button" className="xp-balloon-close pointer-events-auto" aria-label="Close tip" onClick={() => setOpen(false)}>×</button>
              <p className="pr-8">{text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button type="button" className="companion-cloud pointer-events-auto block" aria-label={`Your cloud guide. ${v.act} for a tip.`}
        onClick={() => (open ? setOpen(false) : show(text || `Psst... ${v.act} a cloud and see what I do.`))}>
        <img src="/media/ui/companion.webp" alt="" width="104" height="70" className="h-auto w-[62px] md:w-[104px]" draggable="false" />
      </button>
    </div>
  )
}
