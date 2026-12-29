/**
 * GET /api/site/*  — the website's data, in the shapes of packages/shared/src/site.ts.
 *
 * Security: every query runs WITHOUT a user (`overrideAccess: false`, no `req`), so only what the
 * public may read comes back — published documents only, never drafts, users, submissions or
 * audit logs. Responses only contain the fields the mappers copy, so emails, createdBy, wpId etc.
 * never leave the CMS.
 */
import { sql } from '@payloadcms/db-postgres'
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'

import type { Ad, AdvertiseData, AuthorInfo, Card, ChromeData, DirectoryData, EventItem, EventsData, HomeData, Issue, Link, ListData, ListKind, MagazineData, MagazineIssueData, MenuItem, PageBlock, PageData, PostData, RecentIssue, Resolved, SitemapEntry, Topic } from '@blackbusiness/shared'
import { lexicalToHtml } from '@blackbusiness/shared'
import { archiveIssues, issueNumber, issuePath, latestReaderIssue, READER_PUBLICATION, readerEmbed, readerIssue, readerLibrary, readerLink, readerMonth, readerSlug } from '../utilities/reader'
import { getServerURL, getSiteURL } from '../utilities/revalidate'
import { sanitizeHtml } from '../utilities/sanitizeHtml'
import { articleParts, card, catsOf, cleanExcerpt, fmtShort, img, leadFor, menuCategories, obj, rows, seoFor, playerIn, str, type Doc } from './common'
import { optimizeArticleImages } from './postImages'

const PUBLIC = { overrideAccess: false as const, draft: false as const }
const PER_PAGE = 12
/** Fresh for a minute; the CDN keeps serving (and refreshes in the background) for up to a day. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const POST_CACHE = 'public, s-maxage=20, stale-while-revalidate=20'

const CARD_SELECT = { title: true, slug: true, excerpt: true, featuredImage: true, publishedAt: true, primaryCategory: true, categories: true, authors: true, readingTime: true } as const

const published: Where = { _status: { equals: 'published' } }
const and = (...w: (Where | undefined)[]): Where => ({ and: w.filter(Boolean) as Where[] })

const json = (data: unknown, status = 200, cache = CACHE) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? cache : 'public, s-maxage=30', 'Access-Control-Allow-Origin': '*' } })
const notFound = (what: string) => json({ error: `${what} not found` }, 404)

const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()
const slugParam = (req: PayloadRequest) => {
  const s = param(req, 'slug').toLowerCase()
  return /^[a-z0-9%][a-z0-9%_.-]{0,250}$/.test(s) ? s : ''
}
const pageParam = (req: PayloadRequest) => Math.min(1000, Math.max(1, Number(param(req, 'page')) || 1))
const ctx = () => ({ base: getServerURL(), site: getSiteURL() })

async function findOne(payload: Payload, collection: any, where: Where, depth = 1): Promise<Doc | null> {
  const r = await payload.find({ collection, where, limit: 1, depth, pagination: false, ...PUBLIC })
  return (r.docs[0] as Doc) ?? null
}
const global = (payload: Payload, slug: any, depth = 1) => payload.findGlobal({ slug, depth, ...PUBLIC }) as Promise<Doc>
const idOf = (v: unknown) => (obj(v) ? obj(v)!.id : v)
const idsOf = (v: unknown) => rows(v).map(idOf).filter((x) => x !== null && x !== undefined && x !== '')

const postsPage = (payload: Payload, where: Where | undefined, limit: number, page = 1, sort = '-publishedAt') =>
  payload.find({ collection: 'posts', where: and(published, where), sort, limit, page, depth: 1, select: CARD_SELECT, ...PUBLIC })
const cards = async (payload: Payload, where: Where | undefined, limit: number, size: 'card' | 'large' = 'card'): Promise<Card[]> =>
  ((await postsPage(payload, where, limit)).docs as Doc[]).map((d) => card(d, ctx().base, size))
/** Adds each episode's audio player to podcast cards. */
async function withPlayers(payload: Payload, list: Card[]): Promise<Card[]> {
  if (!list.length) return list
  const r = await payload.find({ collection: 'posts', where: { id: { in: list.map((c) => c.id) } }, limit: list.length, depth: 0, pagination: false, select: { content: true, legacyHtml: true }, ...PUBLIC })
  const by = new Map((r.docs as Doc[]).map((d) => [String(d.id), playerIn(`${JSON.stringify(d.content || '')} ${str(d.legacyHtml)}`)]))
  return list.map((c) => (by.get(String(c.id)) ? { ...c, player: by.get(String(c.id)) } : c))
}
const inCats = (ids: unknown[]): Where => ({ categories: { in: ids } }) as Where
/** Hand-picked articles, in the picked order. */
async function picked(payload: Payload, ids: unknown[], size: 'card' | 'large' = 'card'): Promise<Card[]> {
  if (!ids.length) return []
  const list = await cards(payload, { id: { in: ids } } as Where, ids.length, size)
  return ids.map((id) => list.find((c) => String(c.id) === String(id))).filter((c): c is Card => Boolean(c))
}
const countIn = async (payload: Payload, catId: unknown) =>
  (await payload.count({ collection: 'posts', where: and(published, catId ? inCats([catId]) : undefined), overrideAccess: false })).totalDocs
const catHref = (c: Doc) => `/category/${str(c.path) || str(c.slug)}/`

const handler =
  (fn: (req: PayloadRequest) => Promise<Response>) =>
  async (req: PayloadRequest): Promise<Response> => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`site api ${req.url}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
    }
  }
const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({ path: `/site/${name}`, method: 'get', handler: handler(fn) })

const linksOf = (v: unknown): Link[] => rows<Doc>(v).map((l) => ({ label: str(l.label), href: str(l.href) }))

const authorInfo = (a: Doc | null, base: string): AuthorInfo | null =>
  a && str(a.slug)
    ? { name: str(a.name), slug: str(a.slug), href: `/author/${str(a.slug)}/`, bio: str(a.bio), jobTitle: str(a.jobTitle), avatar: img(a.avatar, base, 'thumbnail') }
    : null

/** Article or page text as HTML. Pictures stored by the CMS itself (local development) get its full address. */
const bodyHtml = (p: Doc) =>
  (p.useLegacyHtml && p.legacyHtml ? str(p.legacyHtml) : lexicalToHtml(p.content) || str(p.legacyHtml)).replace(/ src="\/api\/media\//g, ` src="${getServerURL()}/api/media/`)

const paras = (v: unknown) =>
  str(v)
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)

/** The magazine issue to show: the given (pinned) reader link, else the newest one on read.canadiansme.ca. */
async function issueFor(pinned: string): Promise<Issue> {
  const slug = readerSlug(pinned)
  if (pinned && !slug) return { url: pinned, embed: pinned, month: '', cover: '', title: '' }
  const i = slug ? await readerIssue(slug).catch(() => null) : await latestReaderIssue()
  if (i) return { url: (i.publication === READER_PUBLICATION && issuePath(i)) || readerLink(i.slug), embed: readerEmbed(readerLink(i.slug)), month: readerMonth(i), cover: str(i.cover_url), title: str(i.cover_story_title || i.title) }
  return { url: slug ? readerLink(slug) : readerLibrary(), embed: slug ? readerEmbed(readerLink(slug)) : '', month: '', cover: '', title: '' }
}

/** The archive: one entry per month, newest first. */
async function magazineIssues(): Promise<(RecentIssue & { readerSlug: string })[]> {
  const seen = new Set<string>()
  return (await archiveIssues()).flatMap((i) => {
    const url = issuePath(i)
    if (!url || seen.has(url)) return []
    seen.add(url)
    const month = readerMonth(i)
    // Descriptions copied from the PDF have a line break in the middle of sentences.
    const paragraphs = str(i.description).split(/\n\s*\n/).map((t) => t.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean)
    return [{ slug: url.split('/')[2], month, number: issueNumber(month), url, cover: str(i.cover_url), paragraphs, pages: Number(i.page_count) || 0, readerSlug: i.slug }]
  })
}

/** The main menu. A drop-down's card shows the picked article, else the newest one from the categories it links to. */
async function menuOf(p: Payload, items: unknown, issue: Issue): Promise<MenuItem[]> {
  return Promise.all(
    rows<Doc>(items).map(async (m): Promise<MenuItem> => {
      const columns = rows<Doc>(m.columns).map((c) => ({ heading: str(c.heading), links: linksOf(c.links) }))
      const item: MenuItem = { label: str(m.label), href: str(m.href), columns, feature: null }
      if (!columns.length || m.feature === 'none') return item
      if (m.feature === 'issue') {
        item.feature = { kind: 'issue', href: issue.url, title: issue.month ? `Read the ${issue.month} issue` : 'Read the latest issue', text: issue.title, img: issue.cover ? { src: issue.cover, alt: '' } : null }
        return item
      }
      const paths = menuCategories([item.href, ...columns.flatMap((c) => c.links.map((l) => l.href))])
      let post = (await picked(p, m.featuredPost ? [idOf(m.featuredPost)] : []))[0]
      const kind = post ? 'pick' : 'newest'
      if (!post && paths.length) {
        const cats = await p.find({ collection: 'categories', where: { path: { in: paths } }, limit: 40, depth: 0, pagination: false, ...PUBLIC })
        if (cats.docs.length) post = (await cards(p, inCats(cats.docs.map((c) => c.id)), 1))[0]
      }
      if (!post) post = (await cards(p, undefined, 1))[0]
      if (post) item.feature = { kind, href: post.href, title: post.title, text: '', img: post.img }
      return item
    }),
  )
}

const eventItem = (e: Doc, base: string): EventItem => ({
  id: e.id,
  title: str(e.title),
  date: fmtShort(e.eventDate),
  iso: str(e.eventDate),
  city: str(e.city),
  paragraphs: paras(e.details),
  link: str(e.link),
  img: img(e.image, base, 'card'),
  past: new Date(str(e.eventDate)).getTime() < Date.now() - 864e5,
})
const events = async (p: Payload, when: 'upcoming' | 'past', limit: number) => {
  const edge = new Date(Date.now() - 864e5).toISOString()
  const r = await p.find({
    collection: 'events',
    where: and(published, { eventDate: when === 'upcoming' ? { greater_than_equal: edge } : { less_than: edge } }),
    sort: when === 'upcoming' ? 'eventDate' : '-eventDate',
    limit,
    depth: 1,
    ...PUBLIC,
  })
  return (r.docs as Doc[]).map((e) => eventItem(e, ctx().base))
}

/**
 * Search inside articles (title, summary and full text). Words match by stem and as prefixes.
 * Returns post ids, best first.
 */
async function search(payload: Payload, q: string): Promise<number[]> {
  const terms = q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((t) => t.length > 1)
    .slice(0, 8)
  if (!terms.length) return []
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
  const tsq = terms.map((t) => (t.length <= 2 ? t : `${t}:*`)).join(' & ')
  const r = await db.execute(sql`
    select p.id
    from posts p, to_tsquery('english', ${tsq}) x(q)
    where p._status = 'published' and bb_post_tsv(p.title::text, p.excerpt::text, p.legacy_html::text, p.content) @@ x.q
    order by ts_rank(setweight(to_tsvector('english', coalesce(p.title, '')), 'A') || setweight(to_tsvector('english', coalesce(p.excerpt, '')), 'B'), x.q) desc, p.published_at desc nulls last
    limit 200`)
  return r.rows.map((x) => Number(x.id))
}

const bg = (v: unknown) => (v === 'light' ? 'light' : 'white') as 'white' | 'light'
const side = (v: unknown) => (v === 'left' ? 'left' : 'right') as 'left' | 'right'

/** Page sections (blocks) → the website's shapes. */
async function pageBlocks(payload: Payload, list: unknown, base: string): Promise<PageBlock[]> {
  const out: PageBlock[] = []
  for (const b of rows<Doc>(list)) {
    const common = { kicker: str(b.kicker), title: str(b.title) }
    const button = { buttonLabel: str(b.buttonLabel), buttonHref: str(b.buttonHref) }
    switch (b.blockType) {
      case 'textImage':
        out.push({ type: 'textImage', ...common, paragraphs: paras(b.body), images: rows(b.images).map((m) => img(m, base, 'large')).filter((m): m is NonNullable<typeof m> => Boolean(m)), imageSide: side(b.imageSide), background: bg(b.background), ...button })
        break
      case 'iconList':
        out.push({ type: 'iconList', ...common, img: img(b.image, base, 'large'), imageSide: side(b.imageSide), background: bg(b.background), items: rows<Doc>(b.items).map((i) => ({ title: str(i.title), text: str(i.text) })) })
        break
      case 'magazine':
        out.push({ type: 'magazine', ...common, paragraphs: paras(b.body), issue: await issueFor(str(b.url) || str((await global(payload, 'site-settings', 0)).issueUrl)) })
        break
      case 'postGrid': {
        const ids = idsOf(b.categories)
        out.push({ type: 'postGrid', ...common, posts: await withPlayers(payload, await cards(payload, ids.length ? inCats(ids) : undefined, Math.min(24, Math.max(1, Number(b.count) || 6)))), ...button, background: bg(b.background) })
        break
      }
      case 'videoGrid':
        out.push({ type: 'videoGrid', ...common, videos: rows<Doc>(b.videos).map((v) => ({ id: str(v.youtubeId).replace(/[^\w-]/g, ''), title: str(v.title) })).filter((v) => v.id), ...button, background: bg(b.background) })
        break
      case 'authorsList': {
        const r = await payload.find({ collection: 'authors', limit: 200, depth: 1, pagination: false, sort: 'name', ...PUBLIC })
        const people = await Promise.all(
          (r.docs as Doc[]).map(async (a) => ({ ...authorInfo(a, base)!, count: (await payload.count({ collection: 'posts', where: and(published, { authors: { in: [a.id] } }), overrideAccess: false })).totalDocs })),
        )
        out.push({ type: 'authors', ...common, people: people.filter((x) => x.slug && x.count > 0).sort((x, y) => y.count - x.count) })
        break
      }
      case 'subscribe':
        out.push({ type: 'subscribe', ...common, paragraphs: paras(b.body) })
        break
      case 'contact':
        out.push({ type: 'contact', title: str(b.title), formTitle: str(b.formTitle), lines: rows<Doc>(b.lines).map((l) => ({ label: str(l.label), value: str(l.value) })) })
        break
    }
  }
  return out
}

const adOf = (v: unknown, base: string): Ad => {
  const a = obj(v) || {}
  return { img: img(a.image, base), href: str(a.href), alt: str(a.alt) }
}

export const siteEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const { base } = ctx()
    const [nav, s, h] = await Promise.all([global(p, 'navigation', 0), global(p, 'site-settings', 1), global(p, 'homepage', 1)])
    const social = obj(s.social) || {}
    const topics: Topic[] = await Promise.all(
      rows<Doc>(h.explore)
        .map((x) => obj(x.category))
        .filter((c): c is Doc => Boolean(c?.slug))
        .map(async (c) => ({ name: str(c.title), href: catHref(c), count: await countIn(p, c.id) })),
    )
    const issue = await issueFor(str(s.issueUrl))
    const data: ChromeData = {
      siteName: str(s.siteName) || 'Black Business Magazine',
      tagline: str(s.tagline),
      group: str(s.group),
      email: str(s.email),
      logo: img(s.logo, base, 'card'),
      menu: await menuOf(p, nav.items, issue),
      footer: rows<Doc>(nav.footer).map((c) => ({ title: str(c.title), links: linksOf(c.links) })),
      social: { facebook: str(social.facebook), instagram: str(social.instagram), linkedin: str(social.linkedin), x: str(social.x) },
      newsletter: { title: str(s.newsletterTitle), text: str(s.newsletterText) },
      topics,
      ads: { sidebar: adOf(s.adSidebar, base), banner: adOf(s.adBanner, base) },
      issue,
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const [h, s] = await Promise.all([global(p, 'homepage', 1), global(p, 'site-settings', 0)])
    const newest = await cards(p, undefined, 12)
    const hero = (h.heroPost ? (await picked(p, [idOf(h.heroPost)], 'large'))[0] : undefined) || (await cards(p, undefined, 1, 'large'))[0] || null
    const interviewsCat = obj(h.interviewsCategory)
    const ofCat = (c: unknown, n: number, size: 'card' | 'large' = 'card') => (idOf(c) ? cards(p, inCats([idOf(c)]), n, size) : Promise.resolve([] as Card[]))

    let all = await picked(p, idsOf(h.picks).slice(0, 4))
    if (!all.length) all = await cards(p, { isEditorsPick: { equals: true } }, 4)
    if (all.length < 4) all = [...all, ...(await cards(p, undefined, 8)).filter((c) => !all.some((x) => x.id === c.id))].slice(0, 4)

    const [interviews, tabs, blocks, explore, podcast, upcoming, total, interviewTotal] = await Promise.all([
      ofCat(interviewsCat, 6),
      Promise.all(
        rows<Doc>(h.picksTabs)
          .filter((t) => obj(t.category))
          .map(async (t) => ({ label: str(t.label), href: catHref(obj(t.category)!), posts: await ofCat(t.category, 4) })),
      ),
      Promise.all(
        rows(h.topicBlocks)
          .map(obj)
          .filter((c): c is Doc => Boolean(c?.slug))
          .map(async (c) => ({ name: str(c.title), href: catHref(c), posts: [...(await ofCat(c, 1, 'large')), ...(await ofCat(c, 5)).slice(1)] })),
      ),
      Promise.all(
        rows<Doc>(h.explore)
          .filter((x) => obj(x.category))
          .map(async (x) => {
            const c = obj(x.category)!
            const [latest, count] = await Promise.all([ofCat(c, 1), countIn(p, c.id)])
            return { name: str(c.title), href: catHref(c), text: str(x.text), count, latest: latest[0] ? { title: latest[0].title, img: latest[0].img } : null }
          }),
      ),
      ofCat(h.podcastCategory, 1),
      events(p, 'upcoming', 3),
      countIn(p, null),
      interviewsCat ? countIn(p, interviewsCat.id) : Promise.resolve(0),
    ])
    const data: HomeData = {
      seo: seoFor({ title: str(s.homeTitle) || str(s.siteName), description: str(s.tagline), path: '/', site, image: hero?.img?.src }),
      hero: { kicker: str(h.heroKicker), before: str(h.heroBefore), highlight: str(h.heroHighlight), after: str(h.heroAfter), text: str(h.heroText), post: hero },
      ticker: newest.filter((c) => c.id !== hero?.id).slice(0, 9),
      interviews: { eyebrow: str(h.interviewsEyebrow), title: str(h.interviewsTitle), posts: interviews, href: interviewsCat ? catHref(interviewsCat) : '/latest/' },
      picks: { eyebrow: str(h.picksEyebrow), title: str(h.picksTitle), text: str(h.picksText), tabs: [{ label: 'All', href: '/latest/', posts: all }, ...tabs.filter((t) => t.posts.length)] },
      topicBlocks: blocks.filter((b) => b.posts.length),
      band: {
        title: str(h.bandTitle),
        text: str(h.bandText),
        tag: str(h.bandTag),
        note: str(h.bandNote).replace('{articles}', String(total)).replace('{interviews}', String(interviewTotal)),
      },
      magazine: { tag: str(h.magazineTag), title: str(h.magazineTitle), text: str(h.magazineText), points: rows<Doc>(h.magazinePoints).map((x) => ({ bold: str(x.bold), text: str(x.text) })) },
      explore: { eyebrow: str(h.exploreEyebrow), title: str(h.exploreTitle), text: str(h.exploreText), items: explore },
      podcast: podcast[0] || null,
      events: upcoming,
      advertise: { title: str(h.advertiseTitle), text: str(h.advertiseText), button: str(h.advertiseButton) },
    }
    return json(data)
  }),

  ep('post', async (req) => {
    const slug = slugParam(req)
    if (!slug) return notFound('Post')
    const p = req.payload
    const { base, site } = ctx()
    const d = await findOne(p, 'posts', and(published, { slug: { equals: slug } }), 2)
    if (!d) return notFound('Post')
    const cats = catsOf(d)
    const notThis = { id: { not_equals: d.id } } as Where
    const chosen = await picked(p, idsOf(d.relatedPosts).slice(0, 4))
    const more = chosen.length < 4 ? await cards(p, and(notThis, cats[0] ? inCats([cats[0].id]) : undefined), 8) : []
    const media = obj(d.featuredImage)
    const parts = articleParts(await optimizeArticleImages(sanitizeHtml(bodyHtml(d)), p, (u) => (u.startsWith('/') ? `${base}${u}` : u)))
    const html = parts.html
    const excerpt = cleanExcerpt(str(d.excerpt))
    const audio = obj(d.audio)
    // The name printed in the article wins over the account that uploaded it.
    const writer = (parts.by && (await findOne(p, 'authors', { name: { like: parts.by.replace(/[-\s]+/g, ' ').split(' ').pop()! } }, 1))) || rows<Doc>(d.authors).map(obj).find(Boolean) || null
    const data: PostData = {
      seo: seoFor({ title: str(d.title), description: excerpt, path: `/${str(d.slug)}/`, site, meta: obj(d.meta), image: img(media, base, 'og')?.src }),
      post: {
        id: d.id,
        slug: str(d.slug),
        title: str(d.title),
        html,
        lead: leadFor(excerpt, html),
        excerpt,
        date: fmtShort(d.publishedAt),
        iso: str(d.publishedAt),
        modifiedIso: str(d.contentUpdatedAt || d.updatedAt),
        minutes: Number(d.readingTime) || 1,
        cats: cats.map((c) => ({ name: str(c.title), href: catHref(c) })),
        tags: rows<Doc>(d.tags)
          .map(obj)
          .filter((t): t is Doc => Boolean(t?.slug))
          .map((t) => ({ name: str(t.title), href: `/tag/${str(t.slug)}/` })),
        img: img(media, base, 'xlarge'),
        imgCaption: str(media?.credit || media?.caption),
        audio: str(audio?.url) ? (str(audio!.url).startsWith('/') ? `${base}${audio!.url}` : str(audio!.url)) : '',
        player: parts.player,
        author: authorInfo(writer, base),
        credit: parts.player ? '' : parts.interview || cats.some((c) => ['email-interview', 'business-woman-of-the-month'].includes(str(c.slug))) ? 'Interview by' : 'Words by',
      },
      related: [...chosen, ...more.filter((c) => !chosen.some((x) => x.id === c.id))].slice(0, 4),
    }
    return json(data, 200, POST_CACHE)
  }),

  /** ?kind=category|tag|author|latest|search &slug= &q= &page= */
  ep('list', async (req) => {
    const p = req.payload
    const { base, site } = ctx()
    const kind = param(req, 'kind') as ListKind
    const page = pageParam(req)
    const slug = slugParam(req)
    let where: Where | undefined
    let title = ''
    let description = ''
    let fallback = ''
    let basePath = ''
    let meta: Doc | null = null
    if (kind === 'category' || kind === 'tag') {
      const t = slug ? await findOne(p, kind === 'category' ? 'categories' : 'tags', { slug: { equals: slug } }, 0) : null
      if (!t) return notFound(kind)
      let ids: unknown[] = [t.id]
      if (kind === 'category') {
        // Like WordPress, a category page also lists the articles of its sub-categories.
        const subs = await p.find({ collection: 'categories', where: { path: { like: `${str(t.path) || slug}/` } }, limit: 200, depth: 0, pagination: false, select: { path: true }, ...PUBLIC })
        ids = [t.id, ...(subs.docs as Doc[]).filter((c) => str(c.path).startsWith(`${str(t.path) || slug}/`)).map((c) => c.id)]
      }
      where = { [kind === 'category' ? 'categories' : 'tags']: { in: ids } } as Where
      title = str(t.title)
      description = str(t.description)
      fallback = kind === 'category' ? `Articles about ${title} from Black Business Magazine` : `Articles tagged ${title}`
      basePath = kind === 'category' ? catHref(t) : `/tag/${slug}/`
      meta = obj(t.meta)
    } else if (kind === 'author') {
      const a = slug ? await findOne(p, 'authors', { slug: { equals: slug } }, 1) : null
      if (!a) return notFound('Author')
      where = { authors: { in: [a.id] } } as Where
      title = str(a.name)
      description = str(a.bio)
      fallback = `Articles by ${title}`
      basePath = `/author/${slug}/`
    } else if (kind === 'search') {
      const q = param(req, 'q').slice(0, 120)
      const ids = q ? await search(p, q) : []
      const slice = ids.slice((page - 1) * PER_PAGE, page * PER_PAGE)
      const data: ListData = {
        seo: { ...seoFor({ title: 'Search', path: '/search/', site }), noIndex: true },
        kind,
        kicker: 'Search',
        title: q,
        description: '',
        posts: await picked(p, slice),
        page,
        totalPages: Math.max(1, Math.ceil(ids.length / PER_PAGE)),
        total: ids.length,
        basePath: '/search/',
      }
      return json(data, 200, 'public, s-maxage=60')
    } else if (kind === 'latest') {
      title = 'All articles'
      basePath = '/latest/'
    } else return notFound('List')
    const r = await postsPage(p, where, PER_PAGE, page)
    if (page > 1 && !r.docs.length) return notFound('Page')
    // Page 2 onwards of all articles lives at /page/2/, as on WordPress.
    const path = page > 1 ? (kind === 'latest' ? `/page/${page}/` : `${basePath}page/${page}/`) : basePath
    const data: ListData = {
      seo: seoFor({ title: page > 1 ? `${title} – Page ${page}` : title, description: description || fallback, path, site, meta }),
      kind,
      kicker: { category: 'Category', tag: 'Tag', author: 'Author', latest: 'Archive', search: 'Search' }[kind],
      title,
      description,
      posts: await (slug === 'podcast' ? withPlayers : async (_: Payload, l: Card[]) => l)(p, (r.docs as Doc[]).map((d) => card(d, base))),
      page,
      totalPages: r.totalPages || 1,
      total: r.totalDocs || 0,
      basePath,
    }
    return json(data)
  }),

  ep('page', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'pages', and(published, { slug: { equals: slug } }), 2) : null
    if (!d) return notFound('Page')
    const { base, site } = ctx()
    const hasBlocks = rows(d.blocks).length > 0
    const data: PageData = {
      seo: seoFor({ title: str(d.title), path: `/${slug}/`, site, meta: obj(d.meta), image: img(d.featuredImage, base, 'og')?.src }),
      page: {
        slug,
        title: str(d.title),
        html: hasBlocks ? '' : await optimizeArticleImages(sanitizeHtml(bodyHtml(d)), req.payload, (u) => (u.startsWith('/') ? `${base}${u}` : u)),
        img: img(d.featuredImage, base, 'large'),
        blocks: await pageBlocks(req.payload, d.blocks, base),
      },
    }
    return json(data)
  }),

  ep('directory', async (req) => {
    const slug = slugParam(req)
    const d = slug ? await findOne(req.payload, 'directory-pages', { slug: { equals: slug } }, 1) : null
    if (!d) return notFound('Page')
    const { base, site } = ctx()
    const data: DirectoryData = {
      seo: seoFor({ title: str(d.title), description: str(d.intro), path: `/${slug}/`, site }),
      page: { slug, title: str(d.title), intro: str(d.intro) },
      items: rows<Doc>(d.items).map((i) => ({ name: str(i.name), logo: img(i.logo, base, 'card'), paragraphs: paras(i.text), url: str(i.url), button: str(i.buttonLabel) || 'Explore' })),
    }
    return json(data)
  }),

  ep('events', async (req) => {
    const [upcoming, past] = await Promise.all([events(req.payload, 'upcoming', 50), events(req.payload, 'past', 12)])
    return json({ upcoming, past } satisfies EventsData)
  }),

  ep('advertise', async (req) => {
    const a = await global(req.payload, 'advertise-page', 0)
    const data: AdvertiseData = {
      seo: seoFor({ title: str(a.title) || 'Advertise With Us', description: str(a.description), path: '/advertise-with-us/', site: ctx().site }),
      kicker: str(a.kicker),
      title: str(a.title) || 'Advertise With Us',
      intro: str(a.intro),
      whyTitle: str(a.whyTitle),
      why: rows<Doc>(a.why).map((x) => ({ title: str(x.title), text: str(x.text) })),
      audience: rows<Doc>(a.audience).map((x) => ({ value: str(x.value), label: str(x.label) })),
      waysTitle: str(a.waysTitle),
      ways: rows<Doc>(a.ways).map((x) => ({ title: str(x.title), text: str(x.text), best: str(x.best) })),
      stepsTitle: str(a.stepsTitle),
      steps: rows<Doc>(a.steps).map((x) => str(x.text)).filter(Boolean),
      rates: str(a.rates),
      ctaTitle: str(a.ctaTitle),
      ctaEmails: str(a.ctaEmails).split(/\s+/).filter((e) => e.includes('@')),
      ctaPhone: str(a.ctaPhone),
      mediaKitUrl: str(a.mediaKitUrl),
    }
    return json(data)
  }),

  /** ?path=2026/12/photo.jpg — where a WordPress upload lives now (old image links and Google Images). */
  ep('upload', async (req) => {
    const path = param(req, 'path').replace(/^\/+/, '')
    if (!/^\d{4}\/\d{2}\/[^/]{1,250}$/.test(path)) return notFound('File')
    const url = (x: string) => `https://blackbusinessmagazine.ca/wp-content/uploads/${x}`
    const original = path.replace(/-\d{2,5}x\d{2,5}(\.[a-z0-9]+)$/i, '$1')
    const d = await findOne(req.payload, 'media', { wpUrl: { in: [url(path), url(original)] } }, 0)
    const src = str(d?.url)
    if (!src) return notFound('File')
    return json({ url: src.startsWith('/') ? `${ctx().base}${src}` : src }, 200, 'public, s-maxage=86400')
  }),

  /** What lives at a top-level /<slug>/ address (article, page, resource page, redirect). */
  ep('resolve', async (req) => {
    const slug = slugParam(req)
    const p = req.payload
    let out: Resolved = { type: 'none' }
    if (slug) {
      const [post, page, dir] = await Promise.all([
        findOne(p, 'posts', and(published, { slug: { equals: slug } }), 0),
        findOne(p, 'pages', and(published, { slug: { equals: slug } }), 0),
        findOne(p, 'directory-pages', { slug: { equals: slug } }, 0),
      ])
      if (dir) out = { type: 'directory', slug }
      else if (post) out = { type: 'post', slug }
      else if (page) out = { type: 'page', slug }
    }
    if (out.type === 'none') {
      const path = `/${param(req, 'path').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
      const r = await p.find({ collection: 'redirects', where: { from: { in: [path, path.replace(/\/$/, '')] } }, limit: 1, depth: 1, overrideAccess: true })
      const d = obj(r.docs[0])
      if (d) {
        const to = obj(d.to)
        const ref = obj(to?.reference)
        const target = to?.type === 'custom' ? str(to.url) : obj(ref?.value)?.slug ? `/${str(obj(ref?.value)?.slug)}/` : ''
        if (target) out = { type: 'redirect', to: target, permanent: str(d.type) !== '302' }
      }
    }
    return json(out)
  }),

  ep('magazine', async () => json({ issues: (await magazineIssues()).map(({ readerSlug: _, ...i }) => i) } satisfies MagazineData)),
  ep('magazine-issue', async (req) => {
    const list = await magazineIssues()
    const at = list.findIndex((i) => i.slug === str(req.query?.slug))
    if (at < 0) return notFound('Issue')
    const { readerSlug: rs, ...issue } = list[at]
    return json({ issue: { ...issue, reader: readerLink(rs), embed: readerEmbed(readerLink(rs)) }, newer: list[at - 1] || null, older: list[at + 1] || null } satisfies MagazineIssueData)
  }),

  ep('sitemap', async (req) => {
    const p = req.payload
    const { site } = ctx()
    const out: SitemapEntry[] = ['/', '/latest/', '/magazine/', '/events/', '/advertise-with-us/'].map((x) => ({ loc: `${site}${x}` }))
    const add = (path: string, lastmod?: unknown) => out.push({ loc: `${site}${path}`, ...(lastmod ? { lastmod: str(lastmod) } : {}) })
    const [posts, pages, dirs, cats, tags, authors] = await Promise.all([
      p.find({ collection: 'posts', where: published, limit: 5000, depth: 0, pagination: false, select: { slug: true, updatedAt: true, contentUpdatedAt: true, meta: true, categories: true, tags: true, authors: true }, sort: '-publishedAt', ...PUBLIC }),
      p.find({ collection: 'pages', where: published, limit: 500, depth: 0, pagination: false, select: { slug: true, updatedAt: true, meta: true }, ...PUBLIC }),
      p.find({ collection: 'directory-pages', limit: 200, depth: 0, pagination: false, select: { slug: true, updatedAt: true }, ...PUBLIC }),
      p.find({ collection: 'categories', limit: 500, depth: 0, pagination: false, select: { slug: true, path: true }, ...PUBLIC }),
      p.find({ collection: 'tags', limit: 1000, depth: 0, pagination: false, select: { slug: true }, ...PUBLIC }),
      p.find({ collection: 'authors', limit: 500, depth: 0, pagination: false, select: { slug: true }, ...PUBLIC }),
    ])
    const used = (key: string) => new Set((posts.docs as Doc[]).flatMap((d) => idsOf(d[key]).map(String)))
    const [c, t, a] = [used('categories'), used('tags'), used('authors')]
    for (const d of posts.docs as Doc[]) if (!obj(d.meta)?.noIndex) add(`/${str(d.slug)}/`, d.contentUpdatedAt || d.updatedAt)
    for (const i of await magazineIssues().catch(() => [])) add(i.url)
    for (const d of pages.docs as Doc[]) if (!obj(d.meta)?.noIndex) add(`/${str(d.slug)}/`, d.updatedAt)
    for (const d of dirs.docs as Doc[]) add(`/${str(d.slug)}/`, d.updatedAt)
    // Only lists that have articles: empty lists are thin pages for Google.
    for (const d of cats.docs as Doc[]) if (c.has(String(d.id))) add(catHref(d))
    for (const d of tags.docs as Doc[]) if (t.has(String(d.id))) add(`/tag/${str(d.slug)}/`)
    for (const d of authors.docs as Doc[]) if (a.has(String(d.id))) add(`/author/${str(d.slug)}/`)
    return json({ entries: out }, 200, 'public, s-maxage=3600, stale-while-revalidate=86400')
  }),
]
