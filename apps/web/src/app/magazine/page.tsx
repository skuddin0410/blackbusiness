/* eslint-disable @next/next/no-img-element */
import { Arrow } from '@/components/cards'
import { getMagazine } from '@/lib/cms'
import { simpleMeta } from '@/lib/seo'

export const metadata = simpleMeta('Magazine: every issue', '/magazine/', 'Read the current issue of Black Business Magazine and browse the full archive.')

export default async function Magazine() {
  const { issues } = await getMagazine()
  const [now, ...past] = issues
  return (
    <>
      <section className="magband">
        <div className="wrap">
          <span className="lab gold">The magazine</span>
          <h1>Every issue of Black Business Magazine</h1>
          {now ? (
            <div className="magtop first">
              <a className="magcover" href={now.url}>
                <img src={now.cover} alt={`Front page, ${now.month}`} width={800} height={1035} fetchPriority="high" />
              </a>
              <div>
                <span className="lab gold">
                  Current issue{now.number ? ` · No. ${now.number}` : ''}
                </span>
                <h2>{now.month}</h2>
                {now.paragraphs.slice(0, 1).map((t) => (
                  <p key={t}>{t}</p>
                ))}
                <div className="cs-btns">
                  <a className="btn" href={now.url}>
                    Read the {now.month} issue <Arrow />
                  </a>
                  <a className="btn line" href="/subscription/">
                    Subscribe free
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <p>The issues can’t be shown right now. Please try again in a few minutes.</p>
          )}
        </div>
      </section>
      {past.length ? (
        <section className="wrap sec">
          <h2 className="archh">Past issues</h2>
          <div className="arch">
            {past.map((i, n) => (
              <a key={i.slug} href={i.url}>
                <img src={i.cover} alt={`Front page, ${i.month}`} width={800} height={1035} loading={n < 5 ? 'eager' : 'lazy'} decoding="async" />
                <b>{i.month}</b>
                {i.number ? <span className="lab">Issue No. {i.number}</span> : null}
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
