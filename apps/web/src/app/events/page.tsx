import type { EventItem } from '@blackbusiness/shared'

import { newTab, Pic } from '@/components/cards'
import { PageHead } from '@/components/views'
import { getEvents } from '@/lib/cms'
import { simpleMeta } from '@/lib/seo'

export const metadata = simpleMeta('Events', '/events/', 'Upcoming events from Black Business Magazine and CanadianSME Media Group.')

const Event = ({ e }: { e: EventItem }) => (
  <article className={`ev${e.img ? '' : ' noimg'}`}>
    <Pic img={e.img} alt="" />
    <div>
      <h3>{e.title}</h3>
      <div className="meta">
        <time dateTime={e.iso}>{e.date}</time> · {e.city}
      </div>
      {e.paragraphs.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
      {e.link && !e.past ? (
        <a className="btn" href={e.link} {...newTab(e.link)}>
          Register
        </a>
      ) : null}
    </div>
  </article>
)

export default async function Events() {
  const { upcoming, past } = await getEvents()
  return (
    <>
      <PageHead title="Events" />
      <div className="wrap" style={{ paddingTop: 20 }}>
        {upcoming.length ? upcoming.map((e) => <Event key={e.id} e={e} />) : <p>No events are listed right now. Subscribe to the newsletter below to hear about the next one.</p>}
        {past.length ? (
          <>
            <h2 style={{ marginTop: 48 }}>Past events</h2>
            {past.map((e) => (
              <Event key={e.id} e={e} />
            ))}
          </>
        ) : null}
      </div>
    </>
  )
}
