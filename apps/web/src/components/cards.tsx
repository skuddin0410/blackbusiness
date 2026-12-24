import type { Card as CardData, Img } from '@blackbusiness/shared'

export const Arrow = () => (
  <svg className="icon" aria-hidden="true">
    <use href="#i-arrow" />
  </svg>
)

/* eslint-disable @next/next/no-img-element */
/** `whole`: a picture that is not (almost) 16:9 is shown complete in its box instead of being cut (extra.css). */
export const Pic = ({ img, alt, eager }: { img: Img | null; alt?: string; eager?: boolean }) => {
  if (!img) return null
  const shape = img.w && img.h ? img.w / img.h : 16 / 9
  return <img src={img.src} className={shape < 1.74 || shape > 1.82 ? 'whole' : undefined} alt={alt ?? img.alt} width={img.w} height={img.h} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
}

export const initial = (s: string) => (s || '?').trim().charAt(0).toUpperCase()

/** Story card used in every grid. */
export const Card = ({ p }: { p: CardData }) => (
  <a className="scard" href={p.href}>
    <span className="thumb">
      <Pic img={p.img} />
      {p.cat ? <span className="pill">{p.cat}</span> : null}
    </span>
    <span className="body">
      <h3 className="clamp3">{p.title}</h3>
      <p className="clamp3">{p.excerpt}</p>
      <span className="byline">
        <span className="av">{initial(p.author)}</span>
        <span className="who">
          <b>{p.author}</b>
          <span className="meta">
            {p.date} · {p.minutes} min read
          </span>
        </span>
        <span className="go">
          <Arrow />
        </span>
      </span>
    </span>
  </a>
)

export const RowItem = ({ p }: { p: CardData }) => (
  <a className="rowitem" href={p.href}>
    <span className="thumb">
      <Pic img={p.img} />
    </span>
    <span>
      <h4>{p.title}</h4>
      <p className="clamp2">{p.excerpt}</p>
      <span className="meta">
        {p.date} · {p.minutes} min read
      </span>
    </span>
  </a>
)

/** "**bold**" in CMS text. */
export const Rich = ({ text }: { text: string }) => <>{text.split(/\*\*(.+?)\*\*/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}</>
export const newTab = (href: string) => (/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener' } : {})
