import type { ChromeData } from '@blackbusiness/shared'

import { newTab, Pic } from './cards'
import { Form, Menu } from './client'

/* eslint-disable @next/next/no-img-element */
export const LOGO = '/assets/logo-640.webp'
const Logo = ({ c, style }: { c: ChromeData; style?: React.CSSProperties }) => <img src={c.logo?.src || LOGO} alt={c.siteName} width={210} height={52} style={style} />
const SOCIAL = [
  ['linkedin', 'LinkedIn', 'in'],
  ['instagram', 'Instagram', 'ig'],
  ['facebook', 'Facebook', 'fb'],
  ['x', 'X', 'x'],
] as const
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

export const Header = ({ c }: { c: ChromeData }) => (
  <>
    <div className="topbar">
      <div className="wrap">
        <div className="left">
          <b>{today()}</b>
          <span className="sep" />
          <span className="tag-line">{c.tagline}</span>
        </div>
        <div className="soc">
          <a href="/about-us/">About Us</a>
          <a href="/contact-us/">Contact</a>
          <a href="/latest/">Latest</a>
          {SOCIAL.filter(([k]) => c.social[k]).map(([k, label, icon]) => (
            <a key={k} href={c.social[k]} rel="noopener" target="_blank" aria-label={label}>
              <svg className="icon">
                <use href={`#i-${icon}`} />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </div>
    <header className="hdr">
      <div className="wrap">
        <a className="logo" href="/" aria-label={`${c.siteName} home`}>
          <Logo c={c} />
        </a>
        <Menu items={c.menu} />
        <form className="hsearch" action="/search/" role="search">
          <svg className="icon" aria-hidden="true">
            <use href="#i-search" />
          </svg>
          <input type="search" name="q" placeholder="Search stories, people, topics" aria-label="Search the site" required />
        </form>
        <a className="hsearch-m" href="/search/" aria-label="Search the site">
          <svg className="icon">
            <use href="#i-search" />
          </svg>
        </a>
        <a className="btn sm hide-sm" href="/advertise-with-us/">
          Advertise With Us
        </a>
        <a className="btn sm line hide-sm" href="/subscription/">
          Subscribe Free
        </a>
      </div>
    </header>
  </>
)

export const NewsletterBar = ({ c }: { c: ChromeData }) => (
  <section className="wrap sec" id="newsletter">
    <Form type="newsletter" className="news" thanks="Thanks! You're on the list.">
      <div>
        <div className="disp" style={{ fontSize: 26, fontWeight: 800 }}>
          {c.newsletter.title}
        </div>
        <div style={{ fontSize: 14 }}>{c.newsletter.text}</div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <label>
          Email
          <input type="email" name="email" required placeholder="you@company.com" autoComplete="email" />
        </label>
        <button className="btn dark" type="submit">
          Subscribe
        </button>
      </div>
    </Form>
  </section>
)

export const Footer = ({ c }: { c: ChromeData }) => (
  <footer className="site">
    <div className="wrap g4">
      <div>
        <Logo c={c} style={{ width: 210, height: 'auto' }} />
        <p style={{ marginTop: 12 }}>{c.tagline}.</p>
        <p>Part of the {c.group} family.</p>
      </div>
      {c.footer.map((col) => (
        <div className="cols" key={col.title}>
          <h4>{col.title}</h4>
          {col.links.map((l) => (
            <a key={l.href + l.label} href={l.href} {...newTab(l.href)}>
              {l.label}
            </a>
          ))}
        </div>
      ))}
      <div className="cols">
        <h4>Follow</h4>
        {SOCIAL.filter(([k]) => c.social[k]).map(([k, label]) => (
          <a key={k} href={c.social[k]} rel="noopener" target="_blank">
            {label}
          </a>
        ))}
        <a href="/feed/">RSS feed</a>
      </div>
    </div>
    <div className="wrap base">
      © {new Date().getFullYear()} {c.siteName} · {c.group}. All rights reserved.
    </div>
  </footer>
)

/** Newsletter box and topic list (and an advert, only when one is set in the CMS) beside articles and on the homepage. */
export const Sidebar = ({ c }: { c: ChromeData }) => (
  <aside className="side">
    <div className={c.ads.sidebar.img ? undefined : 'sticky'}>
      <div className="brief">
        <h3>{c.newsletter.title}</h3>
        <p>{c.newsletter.text}</p>
        <Form type="newsletter" thanks="Thanks! You're on the list.">
          <input type="email" name="email" required placeholder="you@company.com" aria-label="Email" autoComplete="email" />
          <button className="btn" type="submit">
            Subscribe free
          </button>
        </Form>
      </div>
      {c.topics.length ? (
        <div className="topics" style={{ marginTop: 22 }}>
          <h3>Explore topics</h3>
          {c.topics.map((t) => (
            <a key={t.href} href={t.href}>
              {t.name} <span>{t.count}</span>
            </a>
          ))}
        </div>
      ) : null}
    </div>
    {c.ads.sidebar.img ? (
      <div className="sticky sidead">
        <div className="adlabel">Advertisement</div>
        <a className="adimg" href={c.ads.sidebar.href || '/advertise-with-us/'} rel="sponsored noopener" target="_blank">
          <Pic img={c.ads.sidebar.img} alt={c.ads.sidebar.alt} />
        </a>
      </div>
    ) : null}
  </aside>
)
