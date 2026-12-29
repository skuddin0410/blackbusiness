/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Arrow } from '@/components/cards'
import { IssueReader } from '@/components/client'
import { getIssue } from '@/lib/cms'
import { simpleMeta } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const d = await getIssue(slug)
  return d ? simpleMeta(`${d.issue.month} issue`, d.issue.url, d.issue.paragraphs[0]?.slice(0, 155) || `Read the ${d.issue.month} issue of Black Business Magazine.`) : {}
}

export default async function IssuePage({ params }: Props) {
  const { slug } = await params
  const d = await getIssue(slug)
  if (!d) notFound()
  const { issue: i, newer, older } = d
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <div className="wrap">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/magazine/">Magazine</a>
          <span>/</span>
          {i.month}
        </div>
      </nav>
      <section className="magband issue">
        <div className="wrap">
          <div className="magtop">
            <a className="magcover" href="#read">
              <img src={i.cover} alt={`Front page of Black Business Magazine, ${i.month}`} width={800} height={1035} fetchPriority="high" />
            </a>
            <div>
              <span className="lab gold">
                {i.number ? `Issue No. ${i.number}` : 'Black Business Magazine'}
                {i.pages ? ` · ${i.pages} pages` : ''}
              </span>
              <h1>{i.month}</h1>
              {i.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <div className="cs-btns">
                <a className="btn" href="#read">
                  Read this issue <Arrow />
                </a>
                <a className="btn line" href="/magazine/">
                  See all issues
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap sec">
        <IssueReader embed={i.embed} reader={i.reader} month={i.month} />
        <div className="inext">
          {older ? (
            <a href={older.url}>
              <span className="lab">Previous issue</span>
              <b>← {older.month}</b>
            </a>
          ) : (
            <span />
          )}
          {newer ? (
            <a href={newer.url}>
              <span className="lab">Next issue</span>
              <b>{newer.month} →</b>
            </a>
          ) : null}
        </div>
      </section>
    </>
  )
}
