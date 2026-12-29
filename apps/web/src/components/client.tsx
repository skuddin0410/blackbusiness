'use client'

import type { Card as CardData, DirectoryData, FormType, Link, MenuFeature, MenuItem } from '@blackbusiness/shared'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { Arrow, Card, newTab, Pic, Rich } from './cards'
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
  /** One step per click; past the last story it starts again. */
  const move = (dir: 1 | -1) => {
    const t = track.current
    if (!t) return
    const step = (t.firstElementChild as HTMLElement | null)?.offsetWidth || 300
    const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 8
    const left = dir > 0 ? (end ? 0 : t.scrollLeft + step) : t.scrollLeft < 8 ? t.scrollWidth : t.scrollLeft - step
    t.scrollTo({ left, behavior: 'smooth' })
  }
  return (
    <>
      <button className="tk-arrow" type="button" aria-label="Previous news" onClick={() => move(-1)}>
        ‹
      </button>
      <div className="track" ref={track}>
        {children}
      </div>
      <button className="tk-arrow" type="button" aria-label="Next news" onClick={() => move(1)}>
        ›
      </button>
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

/** A podcast episode: picture, title and a play button that opens the player in place. */
export function Episode({ p, n }: { p: CardData; n?: number }) {
  const [on, setOn] = useState(false)
  return (
    <article className="epi">
      <a className="thumb" href={p.href} tabIndex={-1} aria-hidden="true">
        <Pic img={p.img} alt="" />
      </a>
      <div className="epi-b">
        <span className="lab">
          {n ? `Episode ${n} · ` : ''}
          {p.date}
        </span>
        <h3>
          <a href={p.href}>{p.title}</a>
        </h3>
        {on && p.player ? (
          <iframe src={`${p.player}?dark=true`} title={`Listen: ${p.title}`} height={200} allow="autoplay" />
        ) : (
          <>
            <p className="clamp2">{p.excerpt}</p>
            <div className="epi-a">
              {p.player ? (
                <button type="button" className="playbtn" onClick={() => setOn(true)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Listen now
                </button>
              ) : null}
              <a className="txt" href={p.href}>
                Episode notes
              </a>
            </div>
          </>
        )}
      </div>
    </article>
  )
}

const KINDS = ['Funding', 'Programs and training', 'Networks and associations'] as const
const kindOf = (name: string): (typeof KINDS)[number] =>
  /credit|financ|fund\b|capital|ventures’|loan/i.test(name) ? 'Funding' : /program|network’s|liftoff|accelerat|alliance|founders network|project|leadership/i.test(name) ? 'Programs and training' : 'Networks and associations'

/** Programs and organizations, with buttons to show one kind at a time. */
export function Orgs({ items }: { items: DirectoryData['items'] }) {
  const [kind, setKind] = useState('')
  const all = items.map((o) => ({ ...o, kind: kindOf(o.name) }))
  const show = all.filter((o) => !kind || o.kind === kind)
  return (
    <>
      <div className="chips orgchips" role="group" aria-label="Show">
        {['', ...KINDS].map((k) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>
            {k || 'All'} <span>{k ? all.filter((o) => o.kind === k).length : all.length}</span>
          </button>
        ))}
      </div>
      <div className="orgs">
        {show.map((o) => (
          <section className="org" key={o.name}>
            <div className="lg">
              <Pic img={o.logo} alt="" />
            </div>
            <div className="bd">
              <span className="lab">{o.kind}</span>
              <h2>{o.name}</h2>
              {o.paragraphs.map((t, i) => (
                <p key={i}>
                  <Rich text={t} />
                </p>
              ))}
              {o.url ? (
                <a className="btn sm" href={o.url} {...newTab(o.url)} aria-label={`${o.button}: ${o.name}`}>
                  {o.button} <Arrow />
                </a>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

const FORMS = 'https://forms.canadiansme.ca'
/** A form from CSME Forms, shown with its own embed script (it sets the height by itself). */
export function FormEmbed({ form, title }: { form: string; title: string }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const s = document.createElement('script')
    s.src = `${FORMS}/embed.js`
    s.async = true
    s.onerror = () => setSlow(true)
    document.body.append(s)
    return () => s.remove()
  }, [])
  const link = (
    <a href={`${FORMS}/f/${form}`} target="_blank" rel="noopener">
      Open the form in a new tab
    </a>
  )
  return (
    <section className="formembed" aria-label={title}>
      <div data-csme-form={form} />
      <noscript>{link}</noscript>
      <p className="meta">{slow ? <>The form could not load here. {link}.</> : <>Form not showing? {link}.</>}</p>
    </section>
  )
}

/** The magazine reader inside this website. Zoom and page buttons are in the reader's own bar. */
export function IssueReader({ embed, reader, month }: { embed: string; reader: string; month: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [src, setSrc] = useState('')
  const [full, setFull] = useState(false)
  /** iPhones have no full-screen mode for pages: there the reader fills the window instead. */
  const [fill, setFill] = useState(false)
  useEffect(() => {
    const page = Number(/^#page-(\d{1,3})$/.exec(location.hash)?.[1]) || 0
    setSrc(page > 1 ? `${embed}&page=${page}` : embed)
    if (page > 1) box.current?.scrollIntoView({ block: 'start' })
    const change = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [embed])
  useEffect(() => {
    if (!fill) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setFill(false)
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', esc)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', esc)
    }
  }, [fill])
  const on = full || fill
  const toggle = () => {
    if (fill) return setFill(false)
    if (document.fullscreenElement) return void document.exitFullscreen()
    if (!box.current?.requestFullscreen) return setFill(true)
    box.current.requestFullscreen().catch(() => setFill(true))
  }
  return (
    <div className={`ireader${on ? ' on' : ''}${fill ? ' fill' : ''}`} ref={box} id="read">
      <div className="ir-bar">
        <span>{month}</span>
        <span className="ir-tip">Press Zoom to enlarge a page</span>
        <button type="button" className="btn sm" onClick={toggle} aria-pressed={on}>
          {on ? 'Close full page' : 'Full page view'}
        </button>
      </div>
      {src ? <iframe src={src} title={`Black Business Magazine, ${month}`} allow="fullscreen; clipboard-write" allowFullScreen /> : <div className="ir-wait" />}
      <noscript>
        <a href={reader}>Read this issue</a>
      </noscript>
    </div>
  )
}
