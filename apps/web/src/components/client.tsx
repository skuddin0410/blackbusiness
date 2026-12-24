'use client'

import type { Card as CardData, FormType, Link, MenuFeature, MenuItem } from '@blackbusiness/shared'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { Arrow, Card, newTab, Pic } from './cards'
import MegaIcon, { linkIcon } from './MegaIcon'

/** The picture card on the right of a drop-down: the newest article, or the magazine's latest issue. */
const Feature = ({ f, eager }: { f: MenuFeature; eager: boolean }) => (
  <a className={`mm-pick${f.kind === 'issue' ? ' issue' : ''}${f.img ? '' : ' noimg'}`} href={f.href} {...newTab(f.href)}>
    {f.img ? <Pic img={{ ...f.img, alt: '' }} eager={eager} /> : null}
    <span className="mm-k">{{ issue: 'Latest issue', pick: 'Editor’s pick', newest: 'Latest story' }[f.kind]}</span>
    <span className="mm-t">{f.title}</span>
    {f.text ? <span className="mm-x">{f.text}</span> : null}
    <span className="mm-b">
      {f.kind === 'issue' ? 'Read the Issue' : 'Read the Full Story'} <span aria-hidden="true">→</span>
    </span>
  </a>
)
const MenuLinks = ({ links }: { links: Link[] }) => (
  <ul className="mm-list">
    {links.map((l) => (
      <li key={l.href + l.label}>
        <a href={l.href} {...newTab(l.href)}>
          <span className="mm-li" aria-hidden="true">
            <MegaIcon name={linkIcon(l.label)} />
          </span>
          <span>{l.label}</span>
        </a>
      </li>
    ))}
  </ul>
)

/** Main menu, as on canadiansme.ca: full-width drop-down panels on desktop, a slide-in menu on tablets and phones. */
export function Menu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(-1)
  const [drawer, setDrawer] = useState(false)
  const [section, setSection] = useState(-1)
  const [warm, setWarm] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const nav = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  /** A short delay, so moving the mouse diagonally into the panel does not close it. */
  const later = (i: number, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(i), ms)
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const inPanel = nav.current?.querySelector<HTMLElement>('li.on:focus-within .mm-caret')
      inPanel?.focus()
      setOpen(-1)
    }
    const away = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && setOpen(-1)
    window.addEventListener('keydown', esc)
    window.addEventListener('pointerdown', away)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('keydown', esc)
      window.removeEventListener('pointerdown', away)
    }
  }, [])
  useEffect(() => {
    if (drawer) dialog.current?.showModal()
    else dialog.current?.close()
    document.documentElement.style.overflow = drawer ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [drawer])
  return (
    <>
      <nav className="mainnav" aria-label="Main" ref={nav} onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)}>
        <ul>
          {items.map((m, i) => {
            const cols = m.columns || []
            if (!cols.length)
              return (
                <li key={m.label} onMouseEnter={() => later(-1, 80)}>
                  <a href={m.href} {...newTab(m.href)}>
                    {m.label}
                  </a>
                </li>
              )
            return (
              <li key={m.label} className={open === i ? 'has on' : 'has'} onMouseEnter={() => later(i, open < 0 ? 60 : 90)} onMouseLeave={() => later(-1, 220)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen((o) => (o === i ? -1 : o))}>
                <a href={m.href} {...newTab(m.href)}>
                  {m.label}
                </a>
                <button
                  className="mm-caret"
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`mm-${i}`}
                  aria-label={`${m.label} menu`}
                  onClick={() => {
                    clearTimeout(timer.current)
                    setOpen(open === i ? -1 : i)
                  }}
                />
                <div className="mm-panel" id={`mm-${i}`}>
                  <div className={m.feature ? 'mm' : 'mm nofeat'}>
                    <div className="mm-cols" style={{ gridTemplateColumns: `repeat(${cols.length},minmax(0,1fr))` }}>
                      {cols.map((c) => (
                        <div className="mm-col" key={c.heading}>
                          <p className="mm-title">{c.heading}</p>
                          <MenuLinks links={c.links} />
                        </div>
                      ))}
                    </div>
                    {m.feature ? <Feature f={m.feature} eager={warm} /> : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </nav>
      <button className="btn sm white menu-toggle" type="button" aria-haspopup="dialog" aria-expanded={drawer} onClick={() => setDrawer(true)}>
        Menu
      </button>
      <dialog className="drawer" ref={dialog} aria-label="Menu" onClose={() => setDrawer(false)} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
        <div className="dr-in">
          <div className="dr-head">
            <b>Menu</b>
            <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)}>
              ×
            </button>
          </div>
          <form className="dr-search" role="search" action="/search/" method="get">
            <input type="search" name="q" aria-label="Search the site" placeholder="Search articles" autoComplete="off" />
            <button className="btn sm" type="submit">
              Search
            </button>
          </form>
          <ul className="dr-list">
            {items.map((m, i) => {
              const cols = m.columns || []
              return (
                <li key={m.label}>
                  {cols.length ? (
                    <>
                      <button type="button" className="dr-top" aria-expanded={section === i} aria-controls={`dr-${i}`} onClick={() => setSection(section === i ? -1 : i)}>
                        {m.label}
                      </button>
                      <div id={`dr-${i}`} hidden={section !== i}>
                        {cols.map((c) => (
                          <div key={c.heading}>
                            <p className="mm-title">{c.heading}</p>
                            <MenuLinks links={c.links} />
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <a className="dr-top" href={m.href} {...newTab(m.href)}>
                      {m.label}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
          <a className="btn" href="/subscription/">
            Subscribe Free
          </a>
          <a className="btn dark" href="/advertise-with-us/">
            Advertise With Us
          </a>
        </div>
      </dialog>
    </>
  )
}

/** Latest News strip with its two arrows. */
export function Ticker({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const move = (left: number) => track.current?.scrollBy({ left, behavior: 'smooth' })
  return (
    <>
      <div className="track" ref={track}>
        {children}
      </div>
      <div className="arrows">
        <button type="button" aria-label="Previous" onClick={() => move(-400)}>
          ‹
        </button>
        <button type="button" aria-label="Next" onClick={() => move(400)}>
          ›
        </button>
      </div>
    </>
  )
}

/** Featured stories with the filter buttons above them. */
export function Picks({ tabs }: { tabs: { label: string; href: string; posts: CardData[] }[] }) {
  const [on, setOn] = useState(0)
  const tab = tabs[on] || tabs[0]
  return (
    <>
      <div className="chips" role="group" aria-label="Filter stories">
        {tabs.map((t, i) => (
          <button key={t.label} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="g4">
        {tab.posts.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
      <div className="seefoot">
        <span>More stories for Black entrepreneurs, new every week.</span>
        <a className="btn dark" href={tab.href}>
          {on ? `View all ${tab.label} stories` : 'View all articles'} <Arrow />
        </a>
      </div>
    </>
  )
}

export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      aria-label={done ? 'Link copied' : 'Copy link'}
      title={done ? 'Copied' : 'Copy link'}
      onClick={() => navigator.clipboard?.writeText(url).then(() => { setDone(true); setTimeout(() => setDone(false), 2500) }).catch(() => undefined)}
    >
      <svg>
        <use href={done ? '#i-check' : '#i-link'} />
      </svg>
    </button>
  )
}

type State = { busy: boolean; ok: boolean; error: string }
/** Sends a form to /api/forms/<type>, which files it in the CMS Inbox. */
export function Form({ type, className, thanks, children, style }: { type: FormType; className?: string; thanks: string; children: ReactNode; style?: React.CSSProperties }) {
  const [s, set] = useState<State>({ busy: false, ok: false, error: '' })
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    set({ busy: true, ok: false, error: '' })
    try {
      const res = await fetch(`/api/forms/${type}/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), source: location.pathname }),
      })
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!j.ok) throw new Error(j.error || 'We could not send your form. Please try again.')
      form.reset()
      set({ busy: false, ok: true, error: '' })
    } catch (err) {
      set({ busy: false, ok: false, error: (err as Error).message })
    }
  }
  return (
    <form className={className} style={style} onSubmit={send} data-busy={s.busy || undefined}>
      <p className="sr" aria-hidden="true">
        <label>
          Leave empty <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      {children}
      <p className={`fmsg${s.error ? ' err' : ''}`} role="status" hidden={!s.ok && !s.error}>
        {s.ok ? thanks : s.error}
      </p>
    </form>
  )
}
