import type { ChromeData, DirectoryData, ListData, PageBlock, PageData, PostData } from '@blackbusiness/shared'
import type { ReactNode } from 'react'

import { absolute, ld, SITE_NAME, SITE_URL } from '@/lib/seo'

import { Arrow, Card, initial, newTab, Pic, Rich } from './cards'
import { Sidebar } from './chrome'
import { CopyLink, Episode, Form, Orgs } from './client'

const monogram = (name: string) =>
  (/^SK\b/i.test(name) ? 'SK' : name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('')).toUpperCase()
const Mic = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
  </svg>
)

/* ---------- article ---------- */
export const Article = ({ d, c }: { d: PostData; c: ChromeData }) => {
  const p = d.post
  const url = absolute(`/${p.slug}/`)
  const [u, t] = [encodeURIComponent(url), encodeURIComponent(p.title)]
  const cat = p.cats[0]
  const share: [string, string, string][] = [
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, 'in'],
    ['X', `https://x.com/intent/post?url=${u}&text=${t}`, 'x'],
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`, 'fb'],
    ['WhatsApp', `https://wa.me/?text=${encodeURIComponent(`${p.title} ${url}`)}`, 'wa'],
  ]
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        headline: p.title,
        description: d.seo.description,
        image: p.img ? [p.img.src] : undefined,
        datePublished: p.iso,
        dateModified: p.modifiedIso || p.iso,
        mainEntityOfPage: url,
        author: p.author ? { '@type': 'Person', name: p.author.name, url: absolute(p.author.href) } : undefined,
        publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/logo.png` } },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', item: `${SITE_URL}/` }, ...(cat ? [{ name: cat.name, item: absolute(cat.href) }] : []), { name: p.title, item: url }].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
      },
    ],
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(schema)} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <div className="wrap">
          <a href="/">Home</a>
          <span>/</span>
          {cat ? (
            <>
              <a href={cat.href}>{cat.name}</a>
              <span>/</span>
            </>
          ) : null}
          {p.title}
        </div>
      </nav>
      <div className="wrap withside">
        <article>
          <header className="ahead">
            <div className="akick">
              {cat ? <a href={cat.href}>{cat.name}</a> : null}
              <span>{p.player ? 'Listen and read' : `${p.minutes} min read`}</span>
            </div>
            <h1>{p.title}</h1>
            <div className="arow">
              <div className="author">
                <span className="av">{p.player ? <Mic /> : monogram(p.author?.name || SITE_NAME)}</span>
                <div>
                  {p.credit ? <span className="lab">{p.credit}</span> : null}
                  <b>{p.player ? 'Black Business Podcast' : p.author ? <a href={p.author.href}>{p.author.name}</a> : SITE_NAME}</b>
                  <span className="meta">
                    {!p.player && p.author?.jobTitle ? `${p.author.jobTitle} · ` : ''}
                    <time dateTime={p.iso}>{p.date}</time>
                  </span>
                </div>
              </div>
              <div className="share">
                <span className="lab">SHARE</span>
                {share.map(([label, href, icon]) => (
                  <a key={icon} href={href} rel="noopener" target="_blank" aria-label={`Share on ${label}`}>
                    <svg>
                      <use href={`#i-${icon}`} />
                    </svg>
                  </a>
                ))}
                <a href={`mailto:?subject=${t}&body=${u}`} aria-label="Share by email">
                  <svg>
                    <use href="#i-mail" />
                  </svg>
                </a>
                <CopyLink url={url} />
              </div>
            </div>
          </header>
          {p.img ? (
            <figure className="ahero" style={{ marginLeft: 0, marginRight: 0 }}>
              <Pic img={p.img} eager />
              {p.imgCaption ? <figcaption className="imgcap">{p.imgCaption}</figcaption> : null}
            </figure>
          ) : null}
          {p.player ? (
            <section className="listen" aria-label="Listen to the episode">
              <span className="lab">Listen to the episode</span>
              <iframe src={`${p.player}?dark=true`} title={`Listen: ${p.title}`} height={200} loading="lazy" />
            </section>
          ) : null}
          {p.audio ? (
            <div className="aud">
              <audio controls preload="none" src={p.audio} />
            </div>
          ) : null}
          {p.lead ? <p className="lead">{p.lead}</p> : null}
          <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
          {p.tags.length ? (
            <div className="atags">
              {p.tags.map((x) => (
                <a href={x.href} key={x.href}>
                  #{x.name}
                </a>
              ))}
            </div>
          ) : null}
          {p.author && !p.player ? (
            <aside className="writer">
              <span className="av">{p.author.avatar ? <Pic img={p.author.avatar} alt="" /> : monogram(p.author.name)}</span>
              <div>
                <span className="lab">{p.credit === 'Interview by' ? 'The interviewer' : 'The writer'}</span>
                <h2>
                  <a href={p.author.href}>{p.author.name}</a>
                </h2>
                {p.author.jobTitle ? <p className="role">{p.author.jobTitle}</p> : null}
                {p.author.bio ? <p className="clamp3">{p.author.bio.split('\n')[0]}</p> : null}
                <a className="btn line" href={p.author.href}>
                  More from {p.author.name} <Arrow />
                </a>
              </div>
            </aside>
          ) : null}
        </article>
        <Sidebar c={c} />
      </div>
      {d.related.length ? (
        <section className="wrap sec">
          <div className="sechead">
            <div>
              <div className="eyebrow">Keep reading</div>
              <h2>More stories</h2>
            </div>
          </div>
          <div className="g4">
            {d.related.map((x) => (
              <Card key={x.id} p={x} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}

/* ---------- lists ---------- */
export const Pager = ({ d, query }: { d: ListData; query?: string }) => {
  if (d.totalPages < 2) return null
  const href = (n: number) => (d.kind === 'search' ? `/search/?q=${encodeURIComponent(query || '')}${n > 1 ? `&page=${n}` : ''}` : n === 1 ? d.basePath : d.kind === 'latest' ? `/page/${n}/` : `${d.basePath}page/${n}/`)
  return (
    <nav className="pager" aria-label="Pages">
      {d.page > 1 ? <a href={href(d.page - 1)} className="pv">← Previous</a> : null}
      <span>
        Page {d.page} of {d.totalPages}
      </span>
      {d.page < d.totalPages ? <a href={href(d.page + 1)} className="nx">Next →</a> : null}
    </nav>
  )
}
export const List = ({ d }: { d: ListData }) => (
  <div className="wrap">
    <div className="pagehead">
      <div className="kicker">{d.kicker}</div>
      <h1 className="serif">{d.title}</h1>
      {d.description ? <p className="meta">{d.description}</p> : null}
    </div>
    {d.posts.some((p) => p.player) ? (
      <div className="epis">
        {d.posts.map((p) => (
          <Episode key={p.id} p={p} />
        ))}
      </div>
    ) : d.posts.length ? (
      <div className="g4" style={{ marginBottom: 12 }}>
        {d.posts.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    ) : (
      <p>No articles here yet.</p>
    )}
    <Pager d={d} />
  </div>
)

/* ---------- pages ---------- */
export const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="wrap pghead">
    <h1>{title}</h1>
    {children}
  </div>
)
const Kicker = ({ text }: { text: string }) => (text ? <div className="eyebrow">{text}</div> : null)
const Btn = ({ label, href, dark }: { label: string; href: string; dark?: boolean }) =>
  label && href ? (
    <a className={`btn${dark ? ' dark' : ''}`} href={href} {...newTab(href)}>
      {label} <Arrow />
    </a>
  ) : null
/** Emails and phone numbers in a contact line become links. */
const Linked = ({ text }: { text: string }) => (
  <>
    {text.split(/([\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s().-]{8,}\d)/g).map((t, i) =>
      i % 2 === 0 ? t : t.includes('@') ? <a key={i} href={`mailto:${t}`}>{t}</a> : <a key={i} href={`tel:${t.replace(/[^\d+]/g, '')}`}>{t}</a>,
    )}
  </>
)

const Block = ({ b }: { b: PageBlock }) => {
  const sec = (body: ReactNode, light = false, id?: string) => (
    <section className={`pgsec${light ? ' light' : ''}`} id={id}>
      <div className="wrap">{body}</div>
    </section>
  )
  switch (b.type) {
    case 'textImage':
      return sec(
        <div className={`split${b.images.length ? (b.imageSide === 'left' ? ' left' : '') : ' solo'}`}>
          <div>
            <Kicker text={b.kicker} />
            {b.title ? <h2>{b.title}</h2> : null}
            {b.paragraphs.map((t, i) => (
              <p key={i}>
                <Rich text={t} />
              </p>
            ))}
            <Btn label={b.buttonLabel} href={b.buttonHref} />
          </div>
          {b.images.length ? (
            <div className={`media${b.images.length > 1 ? ' two' : ''}`}>
              {b.images.map((m) => (
                <Pic key={m.src} img={m} />
              ))}
            </div>
          ) : null}
        </div>,
        b.background === 'light',
      )
    case 'iconList':
      return sec(
        <div className={`split${b.img ? (b.imageSide === 'left' ? ' left' : '') : ' solo'}`}>
          <div>
            <Kicker text={b.kicker} />
            {b.title ? <h2>{b.title}</h2> : null}
            <ul className="nums">
              {b.items.map((x, i) => (
                <li key={i}>
                  <i>{i + 1}</i>
                  <div>
                    {x.title}
                    {x.text ? <p>{x.text}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {b.img ? (
            <div className="media">
              <Pic img={b.img} />
            </div>
          ) : null}
        </div>,
        b.background === 'light',
      )
    case 'magazine':
      return (
        <section className="magband" id="magazine">
          <div className="wrap">
            <div className="magtop">
              {b.issue.cover ? (
                <a className="magcover" href={b.issue.url} {...newTab(b.issue.url)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.issue.cover} alt={`Front page of Black Business Magazine${b.issue.month ? `, ${b.issue.month}` : ''}`} />
                </a>
              ) : null}
              <div>
                <span className="lab gold">{b.issue.month ? `Latest issue · ${b.issue.month}` : b.kicker}</span>
                {b.title ? <h2>{b.title}</h2> : null}
                {b.paragraphs.map((t, i) => (
                  <p key={i}>
                    <Rich text={t} />
                  </p>
                ))}
                <div className="cs-btns">
                  <a className="btn" href={b.issue.url} {...newTab(b.issue.url)}>
                    Read the {b.issue.month || 'latest'} issue <Arrow />
                  </a>
                  <a className="btn line" href="/subscription/">
                    Subscribe Free
                  </a>
                </div>
              </div>
            </div>
            {b.recent.length > 1 ? (
              <>
                <h3 className="magmore">More issues</h3>
                <div className="magrow">
                  {b.recent
                    .filter((x) => x.url !== b.issue.url)
                    .slice(0, 6)
                    .map((x) => (
                      <a key={x.url} href={x.url} {...newTab(x.url)}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={x.cover} alt={`Front page, ${x.month}`} loading="lazy" />
                        <span>{x.month}</span>
                      </a>
                    ))}
                </div>
              </>
            ) : null}
          </div>
        </section>
      )
    case 'postGrid':
      return sec(
        <>
          <Kicker text={b.kicker} />
          {b.title ? <h2>{b.title}</h2> : null}
          {b.posts.some((p) => p.player) ? (
            <div className="epis">
              {b.posts.map((p) => (
                <Episode key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="g3" style={{ margin: '22px 0 26px' }}>
              {b.posts.map((p) => (
                <Card key={p.id} p={p} />
              ))}
            </div>
          )}
          <Btn label={b.buttonLabel} href={b.buttonHref} dark />
        </>,
        b.background === 'light',
      )
    case 'videoGrid':
      return (
        <section className="vidband">
          <div className="wrap">
            {b.kicker ? <span className="lab gold">{b.kicker}</span> : null}
            {b.title ? <h2>{b.title}</h2> : null}
            <div className="vidgrid">
              {b.videos.map((v, i) => (
                <div key={v.id}>
                  <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`} title={v.title || `Video ${i + 1}`} loading={i ? 'lazy' : undefined} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                  {v.title ? <h3>{v.title}</h3> : null}
                </div>
              ))}
            </div>
            {b.buttonLabel && b.buttonHref ? (
              <a className="btn line" href={b.buttonHref} {...newTab(b.buttonHref)}>
                {/youtube/i.test(b.buttonHref) ? 'More videos on YouTube' : b.buttonLabel} <Arrow />
              </a>
            ) : null}
          </div>
        </section>
      )
    case 'authors':
      return sec(
        <>
          <Kicker text={b.kicker} />
          {b.title ? <h2>{b.title}</h2> : null}
          <div className="people">
            {b.people.map((a) => (
              <a className="person" href={a.href} key={a.slug}>
                <span className="av">{a.avatar ? <Pic img={a.avatar} alt="" /> : initial(a.name)}</span>
                <span>
                  <b>{a.name}</b>
                  {a.jobTitle ? <span className="meta">{a.jobTitle} · </span> : null}
                  <span className="meta">
                    {a.count} {a.count === 1 ? 'story' : 'stories'}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </>,
      )
    case 'subscribe':
      return sec(
        <div className="contact">
          <div>
            <Kicker text={b.kicker} />
            {b.title ? <h2>{b.title}</h2> : null}
            {b.paragraphs.map((t, i) => (
              <p key={i} style={{ fontSize: 17, lineHeight: 1.75 }}>
                <Rich text={t} />
              </p>
            ))}
          </div>
          <div className="box">
            <Form type="newsletter" className="fields" thanks="Thanks! You're on the list.">
              <div className="two">
                <label>
                  First name
                  <input name="first" autoComplete="given-name" />
                </label>
                <label>
                  Last name
                  <input name="last" autoComplete="family-name" />
                </label>
              </div>
              <label>
                Email
                <input type="email" name="email" required autoComplete="email" placeholder="you@company.com" />
              </label>
              <button className="btn" type="submit">
                Subscribe free
              </button>
              <span className="meta">You can unsubscribe at any time.</span>
            </Form>
          </div>
        </div>,
      )
    case 'contact':
      return sec(
        <div className="contact">
          <div>
            {b.title ? <h2>{b.title}</h2> : null}
            <dl>
              {b.lines.map((l) => (
                <div key={l.label + l.value}>
                  <dt>{l.label}</dt>
                  <dd>
                    <Linked text={l.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="box">
            {b.formTitle ? <h2>{b.formTitle}</h2> : null}
            <Form type="contact" className="fields" thanks="Thank you. Your message is on its way to our team.">
              <label>
                Your name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Email
                <input type="email" name="email" required autoComplete="email" />
              </label>
              <label>
                Message
                <textarea name="message" rows={6} required />
              </label>
              <button className="btn" type="submit">
                Send message
              </button>
            </Form>
          </div>
        </div>,
      )
  }
}

export const Page = ({ d }: { d: PageData }) => (
  <>
    <PageHead title={d.page.title} />
    {d.page.html ? (
      <div className="wrap">
        <div className="prose" style={{ maxWidth: 820, paddingTop: 24 }} dangerouslySetInnerHTML={{ __html: d.page.html }} />
      </div>
    ) : null}
    {d.page.blocks.map((b, i) => (
      <Block key={i} b={b} />
    ))}
  </>
)

export const Directory = ({ d }: { d: DirectoryData }) => (
  <>
    <section className="dirhead">
      <div className="wrap">
        <span className="lab gold">Funding and support</span>
        <h1>{d.page.title}</h1>
        {d.page.intro ? <p>{d.page.intro}</p> : null}
        <div className="dirlinks">
          <a className="btn" href="/category/funding/">
            Funding articles <Arrow />
          </a>
          <a className="btn line" href="/category/procurement/">
            Winning contracts
          </a>
        </div>
      </div>
    </section>
    <div className="wrap">
      <Orgs items={d.items} />
    </div>
  </>
)
