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

/** The right words for the visitor's device and language (the hero and the cloud guide speak these). */
export function verbs(touch, lang = 'en') {
  if (lang === 'ru') {
    return {
      act: 'Нажмите', look: touch ? 'Проведите пальцем, чтобы осмотреться вокруг.' : 'Зажмите и потяните мышью, чтобы осмотреться вокруг.',
      openCloud: 'Нажмите на облако, чтобы открыть его.', psst: 'Пс-с… Нажмите на облако и посмотрите, что я делаю.',
      swipeOk: 'Ничего страшного, осматриваться можно и пальцем.', tilt: 'Теперь наклоняйте и поворачивайте телефон, чтобы осмотреться.',
      service: 'Есть вопросы? Ответы и цены ниже, или просто напишите мне.', work: 'Все эти работы сделаны в облаках. Нажмите на любую, чтобы увеличить.',
      contact: 'Напишите пару строк, я обязательно отвечу.', notSure: 'Не знаете, с чего начать? Попросите бесплатную проверку сайта.',
    }
  }
  const act = touch ? 'Tap' : 'Click'
  return {
    act, look: touch ? 'Drag or swipe to look all around.' : 'Click and drag to look all around.',
    openCloud: `${act} a cloud to open it.`, psst: `Psst... ${act} a cloud and see what I do.`,
    swipeOk: 'No problem, you can still swipe to look around.', tilt: 'Now tilt and turn your phone to look around.',
    service: 'Questions about this? The answers and prices are below, or send me a message.', work: `Everything here was made in the clouds. ${act} any piece to see it big.`,
    contact: 'Write me a few lines. I’ll make sure it reaches the studio.', notSure: 'Not sure where to start? Ask me for a free website check.',
  }
}
