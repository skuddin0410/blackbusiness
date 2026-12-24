import type { ChromeData, DirectoryData, ListData, PageBlock, PageData, PostData } from '@blackbusiness/shared'
import type { ReactNode } from 'react'

import { absolute, ld, SITE_NAME, SITE_URL } from '@/lib/seo'

import { Arrow, Card, initial, newTab, Pic, Rich } from './cards'
import { Sidebar } from './chrome'
import { CopyLink, Form } from './client'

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
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {p.cats.map((x) => (
                <a className="tag" href={x.href} key={x.href}>
                  {x.name}
                </a>
              ))}
            </div>
            <h1>{p.title}</h1>
            <div className="arow">
              <div className="author">
                <span className="av">{initial(p.author?.name || SITE_NAME)}</span>
                <div>
                  <b>{p.author ? <a href={p.author.href}>{p.author.name}</a> : SITE_NAME}</b>
                  <span className="meta">
                    Published <time dateTime={p.iso}>{p.date}</time> · {p.minutes} min read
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
          {p.author ? (
            <div className="authorbox">
              <span className="av">{initial(p.author.name)}</span>
              <div>
                <div className="meta">Written by</div>
                <b style={{ fontSize: 18 }}>
                  <a href={p.author.href}>{p.author.name}</a>
                </b>
                {p.author.jobTitle ? <div className="meta">{p.author.jobTitle}</div> : null}
                {p.author.bio ? <p style={{ margin: '6px 0' }}>{p.author.bio}</p> : null}
                <div className="meta">
                  <a href={p.author.href}>More stories by {p.author.name} →</a>
                </div>
              </div>
            </div>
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
      {d.page > 1 ? <a href={href(d.page - 1)}>← Newer</a> : null}
      <span>
        Page {d.page} of {d.totalPages}
      </span>
      {d.page < d.totalPages ? <a href={href(d.page + 1)}>Older →</a> : null}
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
    {d.posts.length ? (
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
      return sec(
        <>
          <Kicker text={b.kicker} />
          {b.title ? <h2>{b.title}</h2> : null}
          {b.paragraphs.map((t, i) => (
            <p key={i}>
              <Rich text={t} />
            </p>
          ))}
          {b.issue.embed ? <iframe className="reader" src={b.issue.embed} title={b.issue.title || 'Black Business Magazine'} loading="lazy" allowFullScreen /> : null}
          <p style={{ marginTop: 18 }}>
            <Btn label={b.issue.month ? `Open the ${b.issue.month} issue` : 'Open the magazine'} href={b.issue.url} dark />
          </p>
        </>,
        false,
        'magazine',
      )
    case 'postGrid':
      return sec(
        <>
          <Kicker text={b.kicker} />
          {b.title ? <h2>{b.title}</h2> : null}
          <div className="g3" style={{ margin: '22px 0 26px' }}>
            {b.posts.map((p) => (
              <Card key={p.id} p={p} />
            ))}
          </div>
          <Btn label={b.buttonLabel} href={b.buttonHref} dark />
        </>,
        b.background === 'light',
      )
    case 'videoGrid':
      return sec(
        <>
          <Kicker text={b.kicker} />
          {b.title ? <h2>{b.title}</h2> : null}
          <div className="vids" style={{ margin: '22px 0 26px' }}>
            {b.videos.map((v, i) => (
              <div key={v.id}>
                <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`} title={v.title || `Video ${i + 1}`} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                {v.title ? <h3>{v.title}</h3> : null}
              </div>
            ))}
          </div>
          <Btn label={b.buttonLabel} href={b.buttonHref} dark />
        </>,
        b.background === 'light',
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
    <PageHead title={d.page.title}>{d.page.intro ? <p style={{ fontSize: 18, maxWidth: 760, marginBottom: 0 }}>{d.page.intro}</p> : null}</PageHead>
    <div className="wrap orgs">
      {d.items.map((o) => (
        <section className="org" key={o.name}>
          <div className="lg">
            <Pic img={o.logo} alt="" />
          </div>
          <div className="bd">
            <h2>{o.name}</h2>
            {o.paragraphs.map((t, i) => (
              <p key={i}>
                <Rich text={t} />
              </p>
            ))}
            {o.url ? (
              <a className="btn sm" href={o.url} {...newTab(o.url)} aria-label={`${o.button}: ${o.name}`}>
                {o.button}
              </a>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  </>
)
