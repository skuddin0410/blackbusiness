'use client'

import type { Card as CardData, FormType } from '@blackbusiness/shared'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { Arrow, Card } from './cards'

/** The menu row in the header: a normal row on desktop, a drop-down panel behind the Menu button on phones. */
export function Menu({ items }: { items: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  return (
    <>
      <nav className={`menu${open ? ' open' : ''}`} id="menu" aria-label="Main" onClick={() => setOpen(false)}>
        {items.map((m) => (
          <a key={m.href + m.label} href={m.href}>
            {m.label}
          </a>
        ))}
        <a className="menu-extra" href="/advertise-with-us/">
          Advertise With Us
        </a>
        <a className="menu-extra" href="/subscription/">
          Subscribe Free
        </a>
      </nav>
      <button className="btn sm white menu-toggle" type="button" aria-controls="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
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
