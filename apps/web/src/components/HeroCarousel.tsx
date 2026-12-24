'use client'

import { useEffect, useRef, useState } from 'react'

import type { HeroSlide } from '@/lib/heroSlides'
import { Arrow } from './cards'

const SECONDS = 8

const Title = ({ text }: { text: string }) => <>{text.split('*').map((t, i) => (i % 2 ? <em key={i}>{t}</em> : t))}</>

/** Full-width cover-story carousel. It moves by itself, stops while in use, and stays still for people who ask for less motion. */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [now, setNow] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [seen, setSeen] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const go = (i: number) => setNow((i + slides.length) % slides.length)

  useEffect(() => {
    setSeen(true)
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  const running = playing && !busy && slides.length > 1

  return (
    <section
      className={`cs${running ? ' run' : ''}`}
      aria-roledescription="carousel"
      aria-label="Cover stories"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setBusy(true)}
      onPointerLeave={() => setBusy(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setBusy(true)}
      onBlur={() => setBusy(false)}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        touch.current = null
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(now + (dx < 0 ? 1 : -1))
      }}
    >
      <div className="cs-slides">
        {slides.map((s, i) => (
          <div key={s.name} className={i === now ? 'cs-slide on' : 'cs-slide'} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${s.name}`} inert={i !== now}>
            <picture>
              {i === 0 || seen ? (
                <>
                  <source media="(max-width: 860px)" srcSet={`${s.image}-mobile.webp`} width={900} height={941} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${s.image}.webp`} alt={`${s.name}, ${s.role}`} width={1672} height={941} fetchPriority={i === 0 ? 'high' : 'low'} decoding="async" />
                </>
              ) : null}
            </picture>
            <div className="wrap cs-in">
              <div className="cs-text">
                <p className="cs-k">
                  Cover story <i /> {s.month} 2026
                </p>
                <h2>
                  <Title text={s.title} />
                </h2>
                <p className="cs-by">
                  <b>{s.name}</b>
                  <span>{s.role}</span>
                </p>
                <p className="cs-t">{s.text}</p>
                <div className="cs-btns">
                  <a className="btn" href={s.story} aria-label={`Read the interview with ${s.name}`}>
                    Read the interview <Arrow />
                  </a>
                  <a className="btn line" href={s.issue} target="_blank" rel="noopener">
                    Read the {s.month} issue
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="wrap cs-nav">
        {slides.map((s, i) => (
          <button key={s.name} type="button" className={i === now ? 'cs-tab on' : 'cs-tab'} aria-current={i === now} onClick={() => go(i)}>
            <span className="cs-line">
              <span style={{ animationDuration: `${SECONDS}s` }} onAnimationEnd={() => i === now && go(now + 1)} />
            </span>
            <small>Issue No. {s.issueNo}</small>
            <b>{s.name}</b>
          </button>
        ))}
        <button type="button" className="cs-play" aria-label={playing ? 'Pause the slides' : 'Play the slides'} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} />
          </svg>
        </button>
      </div>
    </section>
  )
}
