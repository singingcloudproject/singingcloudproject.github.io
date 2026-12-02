import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { XpWindow } from './Xp.jsx'
import { BrandIcon } from './Brand.jsx'
import { SITE } from '../config/site.js'
import { useLang } from '../i18n.jsx'

/*
  "Share" button. Phones, tablets and many computers open their own share sheet (Web Share API).
  Everywhere else a small XP window offers Copy link + WhatsApp, Telegram, X, Facebook, LinkedIn, email and text message.
  Always shares the clean home address (no tracking codes, no page state).
*/
const URL_ = SITE.url
const TITLE = 'Singing Cloud Project'
const TEXT = 'Step into a 360° cloud world and see websites that sell and product ads by Singing Cloud Project.'
const e = encodeURIComponent

const TARGETS = [
  { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${e(`${TEXT} ${URL_}`)}` },
  { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${e(URL_)}&text=${e(TEXT)}` },
  { id: 'x', label: 'X', href: `https://x.com/intent/tweet?text=${e(TEXT)}&url=${e(URL_)}` },
  { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(URL_)}` },
  { id: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(URL_)}` },
  { id: 'email', label: 'Email', href: `mailto:?subject=${e(TITLE)}&body=${e(`${TEXT}\n\n${URL_}`)}` },
  { id: 'sms', label: 'Text message', href: `sms:?&body=${e(`${TEXT} ${URL_}`)}` },
]

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* older browsers or no permission: try the old way */ }
  const ta = document.createElement('textarea')
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length)
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  ta.remove()
  return ok
}

function SharePanel({ onClose }) {
  const ru = useLang() === 'ru'
  const panel = useRef()
  const [copied, setCopied] = useState(null) // null | true | false
  useEffect(() => {
    const prev = document.activeElement
    panel.current?.querySelector('[data-first]')?.focus()
    const key = (ev) => { if (ev.key === 'Escape') onClose() }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); prev?.focus?.() }
  }, [onClose])

  const copy = async () => setCopied(await copyText(URL_))

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:items-center" role="presentation">
      <button type="button" className="absolute inset-0 h-full w-full cursor-default bg-black/35" aria-label={ru ? 'Закрыть' : 'Close sharing'} tabIndex={-1} onClick={onClose} />
      <div ref={panel} className="relative w-full max-w-[400px]">
        <XpWindow title="Share Singing Cloud Project" titleId="share-title" as="div" role="dialog" aria-modal="true" onClose={onClose} bodyClassName="p-4">
          <div className="flex gap-2">
            <input className="xp-input min-w-0 flex-1 !py-2 text-[15px]" value={URL_} readOnly aria-label={ru ? 'Адрес сайта' : 'Website address'} onFocus={(ev) => ev.target.select()} />
            <button type="button" data-first className="xp-btn xp-btn-lg xp-btn-default shrink-0" onClick={copy}>{ru ? 'Копировать ссылку' : 'Copy link'}</button>
          </div>
          <p className="mt-2 min-h-[22px] text-[14px] font-bold text-[#2e8b22]" role="status" aria-live="polite">
            {copied === true && '✓ Link copied!'}
            {copied === false && <span className="text-[#b00]">{ru ? 'Не получилось скопировать. Нажмите и удерживайте адрес.' : 'Couldn’t copy. Press and hold the address to copy it.'}</span>}
          </p>
          <ul className="mt-1 grid grid-cols-2 gap-2" aria-label={ru ? 'Поделиться в' : 'Share on'}>
            {TARGETS.map((t) => (
              <li key={t.id}>
                <a href={t.href} target={t.id === 'email' || t.id === 'sms' ? undefined : '_blank'} rel="noopener noreferrer"
                  aria-label={t.id === 'email' || t.id === 'sms' ? `Send by ${t.label.toLowerCase()}` : `Share on ${t.label}`}
                  className="xp-btn xp-btn-lg w-full !justify-start !px-3" onClick={() => setTimeout(onClose, 300)}>
                  <BrandIcon name={t.id} size={22} /> {t.label}
                </a>
              </li>
            ))}
          </ul>
        </XpWindow>
      </div>
    </div>,
    document.body,
  )
}

/** variant "tray" = header button, "button" = XP button (footer) */
export default function ShareButton({ variant = 'button', className = '' }) {
  const ru = useLang() === 'ru'
  const [open, setOpen] = useState(false)
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: TITLE, text: TEXT, url: URL_ }); return }
      catch (err) { if (err?.name === 'AbortError') return } // the visitor closed the share sheet: nothing to do
    }
    setOpen(true)
  }
  const icon = (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4" />
    </svg>
  )
  return (
    <>
      {variant === 'tray'
        ? <button type="button" className={`xp-tray-btn ${className}`} onClick={share} aria-label={ru ? 'Поделиться сайтом' : 'Share this website'} aria-haspopup="dialog">{icon}<span className="hidden text-[13px] font-bold text-white sm:inline">{ru ? 'Поделиться' : 'Share'}</span></button>
        : <button type="button" className={`xp-btn xp-btn-lg ${className}`} onClick={share} aria-haspopup="dialog">{icon} Share this website</button>}
      {open && <SharePanel onClose={() => setOpen(false)} />}
    </>
  )
}
