import { Card } from '@/components/cards'
import { PageHead, Pager } from '@/components/views'
import { getList } from '@/lib/cms'
import { simpleMeta } from '@/lib/seo'

export const metadata = simpleMeta('Search', '/search/', '', true)
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || ''

export default async function Search({ searchParams }: Props) {
  const s = await searchParams
  const q = one(s.q).trim().slice(0, 120)
  const d = q ? await getList('search', '', Math.max(1, Number(one(s.page)) || 1), q) : null
  return (
    <>
      <PageHead title="Search" />
      <div className="wrap">
        <form className="sform" action="/search/" role="search">
          <input name="q" type="search" defaultValue={q} placeholder="Search articles, people, topics" aria-label="Search" autoFocus={!q} />
          <button className="btn" type="submit">
            Search
          </button>
        </form>
        {d ? (
          <>
            <p className="meta" role="status">
              {d.total} {d.total === 1 ? 'result' : 'results'} for “{q}”{d.total ? '' : '. Try a shorter or different word.'}
            </p>
            <div className="g4">
              {d.posts.map((p, n) => (
                <Card key={p.id} p={p} eager={n < 8} />
              ))}
            </div>
            <Pager d={d} query={q} />
          </>
        ) : null}
      </div>
    </>
  )
}
