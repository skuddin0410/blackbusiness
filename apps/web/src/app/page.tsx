import type { Metadata } from 'next'

import { Arrow, newTab, Pic, RowItem } from '@/components/cards'
import { LOGO, Sidebar } from '@/components/chrome'
import { Picks, Ticker } from '@/components/client'
import { getChrome, getHome } from '@/lib/cms'
import { meta } from '@/lib/seo'
import type { HomeTopicBlock } from '@blackbusiness/shared'

export async function generateMetadata(): Promise<Metadata> {
  return meta((await getHome()).seo, '/', { plainTitle: true })
}

const Head = ({ eyebrow, title, text, rule }: { eyebrow: string; title: string; text?: string; rule?: boolean }) => (
  <div className={`sechead${rule ? ' rule' : ''}`}>
    <div>
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  </div>
)

const TopicBlock = ({ b }: { b: HomeTopicBlock }) => {
  const [first, ...rest] = b.posts
  return (
    <div className="topicwrap">
      <section className="wrap">
        <Head eyebrow="Topic" title={b.name} rule />
        <div className="topic" style={{ marginTop: 26 }}>
          <a className="big" href={first.href}>
            <span className="thumb">
              <Pic img={first.img} />
            </span>
            <h3>{first.title}</h3>
            <p className="clamp3">{first.excerpt}</p>
            <span className="meta">
              {first.author} · {first.date} · {first.minutes} min read
            </span>
          </a>
          <div>
            {rest.map((p) => (
              <RowItem key={p.id} p={p} />
            ))}
            <a className="btn dark" href={b.href}>
              All {b.name} stories <Arrow />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default async function Home() {
  const [h, c] = await Promise.all([getHome(), getChrome()])
  const issue = c.issue
  const [firstBlock, ...moreBlocks] = h.topicBlocks
  const hero = h.hero
  const banner = c.ads.banner
  return (
    <>
      <section className="hero">
        <div className="wrap">
        {hero.post ? (
          <a className="pic" href={hero.post.href}>
            <span className="ph">
              <Pic img={hero.post.img} eager />
            </span>
            <span className="cap">
              {hero.post.cat ? <span className="tag">{hero.post.cat}</span> : null}
              <span className="t disp">{hero.post.title}</span>
            </span>
          </a>
        ) : null}
        <div className="txt">
          <div className="kick">{hero.kicker.split('|').map((t, i) => (i ? <span key={i}>&nbsp;| &nbsp;{t.trim()} </span> : <span key={i}>{t.trim()} </span>))}</div>
          <h1>
            {hero.before} <span>{hero.highlight}</span> {hero.after}
          </h1>
          <div className="bar" />
          <p>{hero.text}</p>
          <div className="ctas">
            <a className="btn white" href={issue.url} {...newTab(issue.url)}>
              Read Latest Issue <Arrow />
            </a>
            <a className="btn line" href="/latest/">
              Latest stories
            </a>
          </div>
        </div>
        </div>
      </section>

      <section className="ticker" aria-label="Latest news">
        <div className="wrap">
          <div className="lbl">LATEST NEWS</div>
          <Ticker>
            {h.ticker.map((p) => (
              <a className="it" href={p.href} key={p.id}>
                <Pic img={p.img} alt="" />
                <span>
                  <small>{p.cat}</small>
                  <span className="t clamp3">{p.title}</span>
                </span>
              </a>
            ))}
          </Ticker>
        </div>
      </section>

      <section className="wrap sec withside">
        <div>
          <Head eyebrow={h.interviews.eyebrow} title={h.interviews.title} rule />
          <div className="g2" style={{ marginTop: 24 }}>
            {h.interviews.posts.map((p) => (
              <article className="icard" key={p.id}>
                <a href={p.href} className="thumb" tabIndex={-1} aria-hidden="true">
                  <Pic img={p.img} alt="" />
                </a>
                <div className="body">
                  <h3>
                    <a href={p.href}>{p.title}</a>
                  </h3>
                  <p className="clamp3">{p.excerpt}</p>
                  <div className="foot">
                    <span className="meta">
                      <b>Interview</b> · {p.date}
                    </span>
                    <a className="btn sm" href={p.href} aria-label={`Read the interview: ${p.title}`}>
                      Read the interview
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="seefoot">
            <span>
              More conversations with <b style={{ color: 'var(--ink)' }}>Black founders and business leaders</b>.
            </span>
            <a className="btn dark" href={h.interviews.href}>
              View all interviews <Arrow />
            </a>
          </div>
        </div>
        <Sidebar c={c} />
      </section>

      <section className="wrap sec" id="picks">
        <Head eyebrow={h.picks.eyebrow} title={h.picks.title} text={h.picks.text} />
        <Picks tabs={h.picks.tabs} />
      </section>

      {firstBlock ? <TopicBlock b={firstBlock} /> : null}

      <section className="wrap sec">
        <div className="band">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.logo?.src || LOGO} alt="" width={200} height={49} style={{ width: 200 }} loading="lazy" />
            <h2>{h.band.title}</h2>
            <p>{h.band.text}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="btn" href="/subscription/">
                Subscribe free <Arrow />
              </a>
              <a className="btn line" href={issue.url} {...newTab(issue.url)}>
                Read the latest issue
              </a>
            </div>
          </div>
          <div className="logo-tile">
            <div className="tag">{h.band.tag}</div>
            <p style={{ margin: '16px 0 0', fontSize: 15 }}>{h.band.note}</p>
          </div>
        </div>
      </section>

      {moreBlocks.map((b) => (
        <TopicBlock key={b.href} b={b} />
      ))}

      <section className="wrap sec">
        <div className="adlabel" style={{ textAlign: 'left' }}>
          Advertisement
        </div>
        {banner.img ? (
          <a className="adimg" href={banner.href || '/advertise-with-us/'} rel="sponsored noopener" target="_blank">
            <Pic img={banner.img} alt={banner.alt} />
          </a>
        ) : (
          <a className="adbox" style={{ minHeight: 160 }} href="/advertise-with-us/">
            Your banner here (970 × 250) <b>Advertise with us →</b>
          </a>
        )}
      </section>

      <section className="mag">
        <div className="wrap in">
          {issue.cover ? (
            <div>
              <a className="cover-img" href={issue.url} {...newTab(issue.url)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={issue.cover} alt={`Black Business Magazine cover${issue.month ? `, ${issue.month}` : ''}`} loading="lazy" />
              </a>
              {issue.month ? <div className="month">{issue.month}</div> : null}
            </div>
          ) : (
            <a className="cover" href={issue.url} {...newTab(issue.url)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO} alt="" />
              <span>
                <span className="tag">Digital edition</span>
                <span className="t" style={{ display: 'block', marginTop: 14, color: '#fff' }}>
                  Black Business Magazine
                </span>
                <span style={{ color: '#bbb', marginTop: 6, display: 'block' }}>Read free online every issue</span>
              </span>
            </a>
          )}
          <div>
            <span className="tag">{h.magazine.tag}</span>
            <h2>{h.magazine.title}</h2>
            <div className="bar" />
            <p style={{ color: '#ddd', fontSize: 17 }}>{h.magazine.text}</p>
            <ul>
              {h.magazine.points.map((x, i) => (
                <li key={x.bold}>
                  <i>{i + 1}</i>
                  <span>
                    <b style={{ color: '#fff' }}>{x.bold}</b> {x.text}
                  </span>
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="btn" href={issue.url} {...newTab(issue.url)}>
                Read the latest issue
              </a>
              <a className="btn line" href="/subscription/">
                Subscribe free
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap sec">
        <Head eyebrow={h.explore.eyebrow} title={h.explore.title} text={h.explore.text} />
        <div className="g4">
          {h.explore.items.map((t) => (
            <a className="tcard" href={t.href} key={t.href}>
              <span className="thumb">
                <Pic img={t.latest?.img || null} alt="" />
              </span>
              <span className="body">
                <span className="count">{t.count} stories</span>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
                {t.latest ? (
                  <span className="latest">
                    <small>LATEST</small>
                    <span className="clamp2">{t.latest.title}</span>
                  </span>
                ) : null}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="wrap sec g3">
        <div className="box">
          <h2>Podcast</h2>
          {h.podcast ? (
            <a href={h.podcast.href}>
              <span className="thumb">
                <Pic img={h.podcast.img} />
              </span>
              <span style={{ display: 'block', fontWeight: 700, margin: '12px 0' }}>{h.podcast.title}</span>
            </a>
          ) : null}
          <a className="btn" href="/podcast/">
            All episodes
          </a>
        </div>
        <div className="box">
          <h2>Events</h2>
          {h.events.length ? (
            h.events.map((e) => (
              <a className="evmini" key={e.id} href="/events/">
                <span className="meta">
                  {e.date} · {e.city}
                </span>
                <b>{e.title}</b>
              </a>
            ))
          ) : (
            <p>New events will be announced here soon.</p>
          )}
          <a className="btn" href="/events/">
            See events
          </a>
        </div>
        <div className="box" style={{ background: 'var(--dark)', color: '#fff', borderColor: 'var(--dark)' }}>
          <h2>{h.advertise.title}</h2>
          <p style={{ color: '#ddd' }}>{h.advertise.text}</p>
          <a className="btn" href="/advertise-with-us/">
            {h.advertise.button}
          </a>
        </div>
      </section>
    </>
  )
}

