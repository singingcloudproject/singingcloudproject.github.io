import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { LogoMark, BrandIcon } from './Brand.jsx'
import Companion from './Companion.jsx'
import ShareButton from './Share.jsx'
import BlackFriday from './BlackFriday.jsx'
import { ContactLinks } from './Contact.jsx'
import { SITE, CONTACTS, tgLink, channelLink, callLink } from '../config/site.js'
import { altPath } from '../data/routes.js'
import { setSound, onSoundChange, soundOn } from '../lib/sound.js'
import { useI18n } from '../i18n.jsx'

function useNav() {
  const { t, p, lang } = useI18n()
  return [
    { to: `${p.home()}#services`, label: t.nav.services },
    { to: `${p.home()}#industries`, label: t.nav.industries },
    { to: `${p.home()}#websites`, label: t.nav.demos },
    ...(lang === 'en' ? [{ to: '/work', label: t.nav.work }] : []),
    { to: p.blog(), label: t.nav.blog },
    { to: p.check(), label: t.nav.check },
    { to: p.contact(), label: t.nav.contact },
  ]
}

/** EN ⇄ RU: the same page in the other language (hreflang twin), or that language's home page. */
function LangSwitch({ className = '', onClick }) {
  const { t, lang } = useI18n()
  const { pathname } = useLocation()
  const to = altPath(pathname, lang === 'ru' ? 'en' : 'ru')
  return <Link to={to} hrefLang={lang === 'ru' ? 'en' : 'ru'} lang={lang === 'ru' ? 'en' : 'ru'} aria-label={t.lang.label} onClick={onClick} className={className}>{t.lang.switch}</Link>
}

function SoundToggle() {
  const { t } = useI18n()
  const [on, setOn] = useState(soundOn())
  useEffect(() => onSoundChange(setOn), [])
  return (
    <button type="button" className="xp-tray-btn" aria-pressed={on} aria-label={on ? t.sound.turnOff : t.sound.turnOn}
      title={on ? t.sound.on : t.sound.off} onClick={() => setSound(!on)}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff" stroke="#0a246a" strokeWidth="1.2" strokeLinejoin="round" />
        {on ? (
          <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"><path d="M16 9.5a4 4 0 0 1 0 5" /><path d="M18.5 7a7.5 7.5 0 0 1 0 10" /></g>
        ) : (
          <g stroke="#e8352b" strokeWidth="2.4" strokeLinecap="round"><path d="M16 9l5 6" /><path d="M21 9l-5 6" /></g>
        )}
      </svg>
      <span className="hidden text-[13px] font-bold text-white sm:inline">{on ? t.sound.on : t.sound.off}</span>
    </button>
  )
}

/* Windows XP Start-menu style panel, opened by the two-line menu button (phones and laptops). */
function StartMenu({ onClose }) {
  const { t, c, p, lang } = useI18n()
  const panel = useRef()
  useEffect(() => {
    const prev = document.activeElement
    panel.current?.querySelector('a, button')?.focus()
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') { // keep keyboard focus inside the menu
        const items = [...panel.current.querySelectorAll('a, button')]
        const first = items[0], last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault() }
        else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault() }
      }
    }
    document.addEventListener('keydown', key)
    const narrow = innerWidth < 768
    if (narrow) document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; prev?.focus?.() }
  }, [onClose])

  // rendered into <body>, outside the header, so it can never be clipped by the header's own effects
  return createPortal(
    <div className="fixed inset-0 z-[60]" role="presentation">
      <button type="button" className="absolute inset-0 h-full w-full cursor-default bg-black/30" aria-label={t.menu.close} onClick={onClose} tabIndex={-1} />
      <nav ref={panel} id="site-menu" aria-label={t.menu.label} className="start-menu absolute right-2 top-[60px] max-h-[calc(100svh-72px)] w-[min(94vw,440px)] overflow-y-auto sm:right-4">
        <div className="start-menu-top">
          <img src="/media/ui/companion.webp" alt="" className="h-9 w-auto" />
          <span>Singing Cloud Project</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr]">
          <ul className="start-menu-left">
            <li><Link to={p.home()} onClick={onClose}>{t.menu.home}</Link></li>
            {c.SERVICES.map((s) => <li key={s.id}><Link to={p.service(s.slug)} onClick={onClose}>{s.name}</Link></li>)}
            <li><Link to={`${p.home()}#industries`} onClick={onClose}>{t.nav.industries}</Link></li>
            {lang === 'en' && <li><Link to="/work" onClick={onClose}>{t.nav.work}</Link></li>}
            <li><Link to={p.blog()} onClick={onClose}>{t.nav.blog}</Link></li>
            <li><Link to={p.check()} onClick={onClose}><b>{t.footer.check}</b></Link></li>
            <li><Link to={p.contact()} onClick={onClose}><b>{t.nav.contact}</b></Link></li>
            <li><LangSwitch onClick={onClose} /></li>
          </ul>
          <ul className="start-menu-right">
            {CONTACTS.map((x) => (
              <li key={x.id}><a href={x.href} target="_blank" rel="noopener" onClick={onClose}><BrandIcon name={x.icon || x.id} size={20} /> {x.label}</a></li>
            ))}
            <li><a href={`mailto:${SITE.email}`} onClick={onClose}><span aria-hidden="true" className="inline-block w-5 text-center">✉</span> {t.menu.email}</a></li>
          </ul>
        </div>
        <div className="start-menu-bottom">
          <Link to={p.contact()} onClick={onClose} className="xp-btn xp-btn-default">{t.menu.start}</Link>
          <button type="button" className="xp-btn" onClick={onClose}>{t.menu.closeBtn}</button>
        </div>
      </nav>
    </div>,
    document.body,
  )
}

function Header() {
  const { t, p } = useI18n()
  const nav = useNav()
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => setOpen(false), [pathname, hash])
  return (
    <>
      <header className="xp-header fixed inset-x-0 top-0 z-40">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-black">{t.menu.skip}</a>
        <div className="wrap flex h-[52px] items-center justify-between gap-3">
          <Link to={p.home()} aria-label="Singing Cloud Project" className="min-w-0"><LogoMark /></Link>
          <nav aria-label={t.menu.label} className="hidden items-center gap-1 xl:flex">
            {nav.map((n) => <NavLink key={n.to} to={n.to} className="xp-nav whitespace-nowrap">{n.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-1.5">
            {/* phones: the language switch lives in the menu and the footer, so the logo keeps its room */}
            <LangSwitch className="xp-tray-btn !hidden !px-2.5 text-[13px] font-bold text-white sm:!inline-flex" />
            <a href={channelLink} target="_blank" rel="noopener" className="xp-tray-btn !hidden sm:!inline-flex" aria-label={t.bar.channel} title={t.bar.channel}><BrandIcon name="telegram" size={22} /></a>
            {/* phones: Share sits in the bottom taskbar instead, so the logo keeps its room */}
            <ShareButton variant="tray" className="!hidden md:!inline-flex" />
            <SoundToggle />
            <button type="button" className="xp-tray-btn !px-3" aria-expanded={open} aria-controls="site-menu" aria-label={open ? t.menu.close : t.menu.open} onClick={() => setOpen((v) => !v)}>
              <span className="flex flex-col gap-[5px]" aria-hidden="true">
                <span className={`block h-[2px] w-6 bg-white transition-transform duration-200 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
                <span className={`block h-[2px] w-6 bg-white transition-transform duration-200 ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
              </span>
              <span className="hidden text-[13px] font-bold text-white sm:inline">{t.menu.label}</span>
            </button>
          </div>
        </div>
      </header>
      {open && <StartMenu onClose={() => setOpen(false)} />}
    </>
  )
}

// Thumb-friendly XP taskbar on phones. English: book a call (WhatsApp) + Telegram. Russian: Telegram + WhatsApp.
function MobileBar() {
  const { t, p, lang } = useI18n()
  const { pathname } = useLocation()
  if (pathname.replace(/\/$/, '') === p.contact().replace(/\/$/, '')) return null
  const wa = <a key="wa" className="xp-tray-btn" href={callLink(lang)} target="_blank" rel="noopener" aria-label={t.bar.wa}><BrandIcon name="whatsapp" size={24} /></a>
  const tg = <a key="tg" className="xp-tray-btn" href={tgLink} target="_blank" rel="noopener" aria-label={t.bar.tg}><BrandIcon name="telegram" size={24} /></a>
  return (
    <div className="xp-taskbar fixed inset-x-0 bottom-0 z-30 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 md:hidden">
      <div className="flex items-center gap-2">
        <a href={lang === 'ru' ? tgLink : callLink(lang)} target="_blank" rel="noopener" className="xp-start flex-1">{lang === 'ru' ? t.bar.tg : t.contact.call}</a>
        {lang === 'ru' ? [wa] : [tg]}
        <ShareButton variant="tray" />
      </div>
    </div>
  )
}

function Footer() {
  const { t, c, p } = useI18n()
  const link = 'text-white underline-offset-4 hover:underline'
  return (
    <footer className="xp-footer pb-28 pt-12 md:pb-10">
      <div className="wrap grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <LogoMark />
          <p className="mt-4 max-w-sm text-[15px] text-white">{t.footer.tagline}</p>
          <Link to={p.check()} className="xp-btn xp-btn-default mt-5">{t.footer.check}</Link>
        </div>
        <div>
          <p className="xp-footer-title">{t.footer.services}</p>
          <ul className="mt-3 grid gap-2">
            {c.SERVICES.map((s) => <li key={s.id}><Link className={link} to={p.service(s.slug)}>{s.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="xp-footer-title">{t.footer.industries}</p>
          <ul className="mt-3 grid gap-2">
            {c.NICHES.filter((n) => n.kind === 'industry').map((n) => <li key={n.id}><Link className={link} to={p.niche(n.slug)}>{n.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="xp-footer-title">{t.footer.more}</p>
          <ul className="mt-3 grid gap-2">
            {c.NICHES.filter((n) => n.kind !== 'industry').map((n) => <li key={n.id}><Link className={link} to={p.niche(n.slug)}>{n.title}</Link></li>)}
            <li><Link className={link} to={p.blog()}>{t.nav.blog}</Link></li>
            <li><Link className={link} to={`${p.home()}#refer`}>{t.footer.refer}</Link></li>
            <li><LangSwitch className={link} /></li>
          </ul>
          <ContactLinks className="mt-6 [&_a]:!text-white" />
          <ShareButton className="mt-5" />
        </div>
      </div>
      <div className="wrap mt-10 text-sm text-white/80">
        <p>© {new Date().getFullYear()} Singing Cloud Project</p>
      </div>
    </footer>
  )
}

export default function Layout({ children }) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MobileBar />
      <Companion />
      <BlackFriday />
    </>
  )
}
