import type { Metadata } from 'next'

import { newTab } from '@/components/cards'
import { Form } from '@/components/client'
import { getAdvertise } from '@/lib/cms'
import { meta } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return meta((await getAdvertise()).seo, '/advertise-with-us/')
}

export default async function Advertise() {
  const a = await getAdvertise()
  const kit = a.mediaKitUrl || '#contact'
  return (
    <div className="wrap">
      <div className="pagehead">
        <div className="kicker">{a.kicker}</div>
        <h1 className="serif">{a.title}</h1>
        <p style={{ fontSize: 19, maxWidth: 760 }}>{a.intro}</p>
        <p>
          <a className="btn" href={kit} {...newTab(kit)}>
            Ask for our media kit
          </a>
        </p>
      </div>
      <section className="sec">
        <h2 className="bar">{a.whyTitle}</h2>
        <div className="g3">
          {a.why.map((x) => (
            <div className="pkg" key={x.title}>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </div>
          ))}
        </div>
        {a.audience.length ? (
          <div className="nums3">
            {a.audience.map((x) => (
              <div key={x.label}>
                <b>{x.value}</b>
                {x.label}
              </div>
            ))}
          </div>
        ) : null}
      </section>
      <section className="sec">
        <h2 className="bar">{a.waysTitle}</h2>
        <div className="g3">
          {a.ways.map((x) => (
            <div className="pkg" key={x.title}>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
              {x.best ? <p className="meta">Best for: {x.best}</p> : null}
            </div>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2 className="bar">{a.stepsTitle}</h2>
        <ol style={{ fontSize: 17, maxWidth: 760 }}>
          {a.steps.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        {a.rates ? <p>{a.rates}</p> : null}
      </section>
      <section className="sec" id="contact">
        <div className="cta">
          <div>
            <div className="disp" style={{ fontSize: 26, fontWeight: 700 }}>
              {a.ctaTitle}
            </div>
            <div style={{ fontSize: 14, color: '#ddd', marginTop: 6 }}>
              {a.ctaEmails.length ? 'Email ' : ''}
              {a.ctaEmails.map((e, i) => (
                <span key={e}>
                  {i ? ' or ' : ''}
                  <a style={{ color: '#fff', textDecoration: 'underline' }} href={`mailto:${e}?subject=Advertising%20with%20Black%20Business%20Magazine`}>
                    {e}
                  </a>
                </span>
              ))}
              {a.ctaPhone ? (
                <>
                  {' · Call '}
                  <a style={{ color: '#fff' }} href={`tel:${a.ctaPhone.replace(/[^\d+]/g, '')}`}>
                    {a.ctaPhone}
                  </a>
                </>
              ) : null}
            </div>
          </div>
        </div>
        <div className="box" style={{ marginTop: 22, maxWidth: 820 }}>
          <h2>Request the media kit</h2>
          <Form type="advertise" className="fields" thanks="Thank you. We will send you the media kit and get back to you soon.">
            <div className="two">
              <label>
                Your name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Company
                <input name="company" required autoComplete="organization" />
              </label>
            </div>
            <div className="two">
              <label>
                Email
                <input type="email" name="email" required autoComplete="email" />
              </label>
              <label>
                Interested in
                <select name="interest" defaultValue="">
                  <option value="">Not sure yet</option>
                  {a.ways.map((x) => (
                    <option key={x.title}>{x.title}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Your goal, audience and budget (optional)
              <textarea name="message" rows={4} />
            </label>
            <button className="btn" type="submit">
              Request the media kit
            </button>
          </Form>
        </div>
      </section>
    </div>
  )
}
