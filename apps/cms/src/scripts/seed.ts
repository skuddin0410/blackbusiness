/**
 * Loads the whole Black Business Magazine website into an empty CMS: 178 articles with their pictures,
 * categories, tags, authors, pages, the Resources page, menus, homepage and settings.
 *
 *   pnpm seed                 # only fills what is missing; safe to run again
 *
 * Source: apps/cms/seed-files (the content that was moved off WordPress). Nothing an editor has changed
 * is overwritten (except articles named in SEED_UPDATE): items that already exist (same web address) are skipped, and so are globals that have content.
 */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import config from '../payload.config'

/* eslint-disable @typescript-eslint/no-explicit-any */
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../seed-files')
const WP = 'https://blackbusinessmagazine.ca/wp-content/uploads/'
const CTX = () => ({ disableRevalidate: true, preserveSlug: true, fromImport: true })
const read = (f: string) => readFileSync(path.join(DIR, f), 'utf8')
const id24 = (() => {
  let n = 0
  return () => (++n).toString(16).padStart(24, '0')
})()

const payload: Payload = await getPayload({ config })
const errors: string[] = []
/** SEED_UPDATE=slug-one,slug-two: replace these existing articles with the seed file (after they changed on WordPress). */
const UPDATE = new Set((process.env.SEED_UPDATE || '').split(',').filter(Boolean))

const find = async (collection: any, where: any) =>
  (await payload.find({ collection, where, limit: 1, depth: 0, pagination: false, draft: true, overrideAccess: true })).docs[0] as any
const create = async (collection: any, data: any, extra: any = {}) =>
  (await payload.create({ collection, data, overrideAccess: true, context: CTX(), depth: 0, ...extra })) as any

// ---------- pictures ----------
const mediaIds = new Map<string, Promise<number | null>>()
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }
/** /images/2026/12/photo.jpg → media id. File names get the year and month in front: WordPress reused names like 15.jpg every month. */
const media = (src: string, alt = '', credit = '', logo = false): Promise<number | null> => {
  const rel = decodeURIComponent(src).replace(/^\/images\//, '')
  if (!mediaIds.has(rel)) {
    mediaIds.set(
      rel,
      (async () => {
        const wpUrl = WP + rel
        const have = await find('media', { wpUrl: { equals: wpUrl } })
        if (have) return have.id as number
        const file = path.join(DIR, 'images', rel)
        if (!existsSync(file)) {
          errors.push(`picture missing: ${rel}`)
          return null
        }
        // Logos come with wide white margins: cut them off so every logo fills its card.
        const data = logo ? await sharp(file).trim({ threshold: 12 }).toBuffer() : readFileSync(file)
        const ext = (rel.match(/\.([a-z]+)$/i)?.[1] || 'jpg').toLowerCase()
        const name = `${rel.replace(/(\.(jpe?g|png|webp|gif))+$/i, '').normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 110)}.${ext}`
        const doc = await create('media', { alt, credit: credit || null, wpUrl }, { file: { data, name, mimetype: MIME[ext] || 'image/jpeg', size: data.length } })
        return doc.id as number
      })().catch((e) => {
        errors.push(`picture ${rel}: ${(e as Error).message}`)
        return null
      }),
    )
  }
  return mediaIds.get(rel)!
}

// ---------- article text → editor content (nothing is lost: pictures, tables and players become editor blocks) ----------
const field = (payload.collections.posts.config.flattenedFields as any[]).find((f) => f.name === 'content')
const editorConfig = await editorConfigFactory.fromField({ field })
const BLOCKS = new Set(['paragraph', 'heading', 'list', 'quote', 'horizontalrule'])
const paragraph = (children: any[]) => ({ type: 'paragraph', version: 1, direction: null, format: '', indent: 0, textFormat: 0, textStyle: '', children })
const fixLinks = (n: any) => {
  if (n.type === 'link' || n.type === 'autolink') {
    const url = String(n.fields?.url || '')
    n.fields = { ...n.fields, linkType: 'custom', url, newTab: /^https?:/i.test(url) && !/^https?:\/\/(www\.)?blackbusinessmagazine\.ca/i.test(url) }
  }
  ;(n.children || []).forEach(fixLinks)
}
const textNodes = (html: string): any[] => {
  if (!html.trim()) return []
  const state: any = convertHTMLToLexical({ editorConfig, html, JSDOM: JSDOM as any })
  const out: any[] = []
  let stray: any[] = []
  for (const n of state.root.children) {
    fixLinks(n)
    if (BLOCKS.has(n.type)) {
      if (stray.length) out.push(paragraph(stray))
      stray = []
      out.push(n)
    } else stray.push(n)
  }
  if (stray.length) out.push(paragraph(stray))
  return out
}
async function toContent(html: string) {
  const doc = new JSDOM(`<body>${html}</body>`).window.document
  const children: any[] = []
  let buf = ''
  const flush = () => {
    children.push(...textNodes(buf))
    buf = ''
  }
  for (const node of Array.from(doc.body.childNodes) as any[]) {
    if (node.nodeType !== 1) {
      buf += node.textContent?.trim() ? node.textContent : ''
      continue
    }
    const el = node as HTMLElement
    const image = el.matches('img') ? el : el.querySelector('img')
    if (image && el.matches('figure,img,p') && el.querySelectorAll('img').length <= 1 && (el.matches('figure,img') || !el.textContent?.trim())) {
      flush()
      const credit = el.querySelector('figcaption')?.textContent?.trim() || ''
      const alt = image.getAttribute('alt') || ''
      const value = await media(image.getAttribute('src') || '', alt, credit)
      if (value) children.push({ type: 'upload', version: 3, format: '', id: id24(), relationTo: 'media', value, fields: { alt, credit, align: 'center' } })
    } else if (el.matches('table,iframe,figure') || el.querySelector('table,iframe,img')) {
      flush()
      children.push({ type: 'block', version: 2, format: '', fields: { id: id24(), blockName: '', blockType: 'html', html: el.outerHTML } })
    } else buf += el.outerHTML
  }
  flush()
  return { root: { type: 'root', version: 1, direction: null, format: '', indent: 0, children } }
}

const pool = async <T>(items: T[], n: number, fn: (x: T) => Promise<void>) => {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++])
  }))
}

// ---------- categories, tags, authors ----------
const cats = new Map<string, number>()
for (const c of JSON.parse(read('data/categories.json')) as any[]) {
  const doc = (await find('categories', { slug: { equals: c.slug } })) || (await create('categories', { title: c.name.trim(), slug: c.slug, generateSlug: false, description: c.description || null }))
  cats.set(c.name.trim(), doc.id)
}
const tags = new Map<string, number>()
for (const t of JSON.parse(read('data/tags.json')) as any[]) {
  const doc = (await find('tags', { slug: { equals: t.slug } })) || (await create('tags', { title: t.name.trim(), slug: t.slug, generateSlug: false }))
  tags.set(t.name.trim(), doc.id)
}
const authors = new Map<string, number>()
for (const a of JSON.parse(read('data/authors.json')) as any[]) {
  const doc = (await find('authors', { slug: { equals: a.slug } })) || (await create('authors', { name: a.name, slug: a.slug, generateSlug: false, bio: a.bio || null }))
  if (a.bio && !doc.bio) await payload.update({ collection: 'authors', id: doc.id, data: { bio: a.bio }, overrideAccess: true, context: CTX(), depth: 0 })
  authors.set(a.name, doc.id)
}
console.log(`categories ${cats.size}, tags ${tags.size}, authors ${authors.size}`)

// ---------- articles ----------
let made = 0
await pool(readdirSync(path.join(DIR, 'posts')).filter((f) => f.endsWith('.md')).sort(), 3, async (f) => {
  try {
    const [, head, body] = read(`posts/${f}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!
    const m = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), JSON.parse(l.slice(l.indexOf(':') + 1))])) as any
    const slug = m.permalink.replace(/^\/|\/$/g, '')
    const have = await find('posts', { slug: { equals: slug } })
    if (have && !UPDATE.has(slug)) return
    const missing = [...m.categories.filter((c: string) => !cats.has(c.trim())), ...m.postTags.filter((t: string) => !tags.has(t.trim()))]
    if (missing.length || !authors.has(m.author)) errors.push(`${slug}: unknown ${[...missing, authors.has(m.author) ? '' : m.author].join(', ')}`)
    const categories = m.categories.map((c: string) => cats.get(c.trim())).filter(Boolean)
    const suffix = ' – Black Business Magazine'
    const seoTitle = String(m.seoTitle || '')
    const plain = seoTitle.endsWith(suffix) ? seoTitle.slice(0, -suffix.length) : seoTitle
    const data = {
      title: m.title,
      slug,
      generateSlug: false,
      excerpt: m.description || null,
      featuredImage: m.image ? await media(m.image, m.imageAlt || m.title) : null,
      content: await toContent(body),
      categories,
      primaryCategory: categories[0] || null,
      tags: m.postTags.map((t: string) => tags.get(t.trim())).filter(Boolean),
      authors: authors.has(m.author) ? [authors.get(m.author)] : [],
      publishedAt: `${m.date}Z`,
      contentUpdatedAt: `${m.modified || m.date}Z`,
      meta: { title: plain && plain !== m.title ? plain : null },
      _status: 'published',
    }
    if (have) await payload.update({ collection: 'posts', id: have.id, data: data as any, overrideAccess: true, context: CTX(), depth: 0 })
    else await create('posts', data)
    if (++made % 25 === 0) console.log(`  ${made} articles`)
  } catch (e) {
    errors.push(`${f}: ${(e as Error).message}`)
  }
})
console.log(`articles added or updated: ${made}`)

// ---------- pages ----------
const img = (p: string, alt: string) => media(`/images/${p}`, alt)
const pages: { slug: string; title: string; description: string; blocks: () => Promise<any[]> }[] = [
  {
    slug: 'about-us',
    title: 'About Us',
    description: 'Black Business Magazine is a Canadian digital publication supporting Black-owned businesses through stories, insights and resources.',
    blocks: async () => [
      { blockType: 'textImage', title: 'Empowering Black Entrepreneurs Across Canada', body: 'A digital publication supporting Black owned businesses through stories, insights, and resources', images: [], buttonLabel: 'Explore the Magazine', buttonHref: '#magazine', background: 'white', imageSide: 'right' },
      {
        blockType: 'textImage',
        kicker: 'About',
        title: 'What is Black Business Magazine?',
        body: '**Black Business Magazine** is a Canadian digital publication dedicated to supporting, elevating, and empowering Black entrepreneurs and business owners across Canada.\n\nOur platform features founder stories, in depth interviews, and practical articles designed to help Black owned businesses start, grow, and scale. We focus on real challenges, real experiences, and real solutions that matter to entrepreneurs navigating today’s business landscape.\n\nBlack Business Magazine is proudly **powered by CanadianSME Small Business Magazine**, a national platform known for supporting and amplifying small and medium sized businesses across Canada. This partnership allows us to combine trusted media experience with a focused mission to serve Black entrepreneurs more intentionally.\n\nWe publish our magazine digitally to ensure accessibility, reach, and impact for entrepreneurs nationwide.',
        images: [await img('2026/01/What-is-She-Success-Business-Magazine.jpg', 'Two business owners smiling at a laptop')],
        imageSide: 'right',
        background: 'light',
      },
      { blockType: 'textImage', title: 'Our Vision', body: 'To build a leading national platform that strengthens Black entrepreneurship, drives economic inclusion, and contributes to a more equitable and representative Canadian business ecosystem.', images: [await img('2026/01/Our-Vision.jpg', 'Business colleagues in a bright office')], imageSide: 'left', background: 'white' },
      { blockType: 'textImage', title: 'Our Mission', body: 'To provide Black entrepreneurs in Canada with meaningful visibility, practical knowledge, and trusted resources that support business creation, growth, and long term success.', images: [await img('2026/01/Our-Mission.jpg', 'Two people working together at a laptop')], imageSide: 'right', background: 'white' },
      {
        blockType: 'iconList',
        title: 'What we do',
        image: await img('2026/01/WHAT-WE-DO.jpg', 'Smiling businessman in glasses and a navy suit'),
        imageSide: 'left',
        background: 'light',
        items: [
          'Feature Black entrepreneurs, founders, and leaders through interviews and profiles',
          'Publish actionable articles focused on starting, managing, and growing businesses',
          'Share insights on funding, leadership, innovation, and market access',
          'Provide a digital magazine that informs, educates, and inspires Black business owners',
        ].map((title) => ({ title })),
      },
      { blockType: 'magazine', kicker: 'Black Business', title: 'Empowering Canadian Black Business Owners' },
      {
        blockType: 'textImage',
        kicker: 'Black Business',
        title: 'Our Digital Magazine',
        body: 'Our digital magazine brings together curated interviews, expert insights, and business focused content created specifically for Black entrepreneurs in Canada. Each issue is designed to deliver clarity, confidence, and direction for real world business growth.',
        images: [await img('2026/01/OUR-DIGITAL-MAGAZINE-top-image.jpg', 'Two men looking at a tablet together'), await img('2026/01/OUR-DIGITAL-MAGAZINE-bottom-image.jpg', 'Business owners reading together')].filter(Boolean),
        imageSide: 'right',
        background: 'white',
      },
    ],
  },
  {
    slug: 'podcast',
    title: 'Podcast',
    description: 'The Black Business Podcast: conversations with Black entrepreneurs, business leaders, investors, innovators and changemakers.',
    blocks: async () => [
      {
        blockType: 'textImage',
        kicker: 'Black Business Podcast',
        title: 'Featured Episodes',
        body: 'Explore conversations with Black entrepreneurs, business leaders, investors, innovators, and changemakers who are driving growth and creating impact across industries.\n\nEach episode highlights real experiences, practical lessons, and leadership insights from individuals building successful businesses, creating opportunities, strengthening communities, and shaping the future of Black entrepreneurship.\n\nThese are not theoretical discussions. They are authentic stories and experience driven conversations from leaders who are overcoming challenges, creating economic opportunity, and leaving a lasting impact through business, innovation, and leadership.',
        images: [await img('2026/06/Untitled-design-14-1.jpg', 'Podcast microphone in a studio')],
        imageSide: 'right',
        background: 'white',
      },
      { blockType: 'postGrid', kicker: 'Black Business Podcast', title: 'Podcast Series', categories: [cats.get('Podcast')], count: 6, buttonLabel: 'Explore More', buttonHref: '/category/podcast/', background: 'light' },
      { blockType: 'videoGrid', kicker: 'Black Business Podcast', title: 'Video Podcast Series', videos: ['V79rVsrlr_8', '9r3h-O01wLs', 'T-mSNOET18M'].map((youtubeId) => ({ youtubeId })), buttonLabel: 'Explore More', buttonHref: 'https://www.youtube.com/c/CanadianSMESmallBusinessMagazine', background: 'white' },
    ],
  },
  {
    slug: 'contact-us',
    title: 'Contact Us',
    description: 'Contact Black Business Magazine: editorial, advertising and general inquiries.',
    blocks: async () => [
      {
        blockType: 'contact',
        formTitle: 'Contact Form',
        lines: [
          { label: 'SK Uddin, Founder', value: 'sk@canadiansme.ca' },
          { label: 'Raoof', value: '+1 437 778 4446 / raoof@canadiansme.ca' },
          { label: 'General Inquiry', value: 'amanda@canadiansme.ca' },
          { label: 'Email', value: 'info@blackbusinessmagazine.ca' },
          { label: 'Address', value: 'Cmarketing Inc, 6345 Dixie Rd, Unit 202, Mississauga, ON L5T 1M9' },
        ],
      },
    ],
  },
  {
    slug: 'subscription',
    title: 'Subscription',
    description: 'Subscribe to Black Business Magazine for free: founder stories, in-depth interviews and practical articles.',
    blocks: async () => [
      {
        blockType: 'subscribe',
        title: 'Subscribe now for free.',
        body: 'Black Business Magazine is a Canadian digital publication dedicated to supporting, elevating, and empowering Black entrepreneurs and business owners across Canada. Our platform features founder stories, in depth interviews, and practical articles designed to help Black owned businesses start, grow, and scale. We focus on real challenges, real experiences, and real solutions that matter to entrepreneurs navigating today’s business landscape.',
      },
      { blockType: 'magazine', kicker: 'Digital edition', title: 'Read the latest issue' },
    ],
  },
  { slug: 'our-authors', title: 'Our Authors', description: 'Meet the writers behind Black Business Magazine.', blocks: async () => [{ blockType: 'authorsList' }] },
]
for (const p of pages) {
  if (await find('pages', { slug: { equals: p.slug } })) continue
  try {
    await create('pages', { title: p.title, slug: p.slug, generateSlug: false, blocks: await p.blocks(), meta: { description: p.description }, _status: 'published' })
  } catch (e) {
    errors.push(`page ${p.slug}: ${(e as Error).message}`)
  }
}

// Resources: one card per organisation.
if (!(await find('directory-pages', { slug: { equals: 'resources' } }))) {
  const body = read('data/resources.html').replace(/^---[\s\S]*?\n---\n/, '')
  const doc = new JSDOM(`<body>${body}</body>`).window.document
  const items: any[] = []
  for (const h of Array.from(doc.querySelectorAll('h2')) as any[]) {
    let before = h.previousSibling
    while (before && !(before.nodeType === 1 && (before.matches('img') || before.querySelector('img')))) before = before.previousSibling
    let text = ''
    let n = h.nextSibling
    while (n && !(n.nodeType === 1 && n.matches('a,h2'))) {
      text += `${n.textContent}\n`
      n = n.nextSibling
    }
    const name = h.textContent.replace(/\s+/g, ' ').trim()
    const picture = before?.matches('img') ? before : before?.querySelector('img')
    const url = (n?.matches?.('a') ? n.getAttribute('href') : '') || before?.getAttribute?.('href') || ''
    items.push({ name, logo: picture ? await media(picture.getAttribute('src'), `${name} logo`, '', true) : null, text: text.split(/\n\s*\n/).map((t: string) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n'), url, buttonLabel: 'Explore' })
  }
  await create('directory-pages', { title: 'Resources', slug: 'resources', intro: 'Organizations, programs and funds that support Black entrepreneurs in Canada.', items })
  console.log(`resources: ${items.length} organisations`)
}

// ---------- globals ----------
const cat = (n: string) => cats.get(n)!
const seedGlobal = async (slug: any, isEmpty: (d: any) => boolean, data: any) => {
  const have = await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
  if (isEmpty(have)) await payload.updateGlobal({ slug, data, overrideAccess: true, context: CTX(), depth: 0 })
}
const links = (l: [string, string][]) => l.map(([label, href]) => ({ label, href }))
const MENU = JSON.parse(readFileSync(new URL('../../seed-files/data/menu.json', import.meta.url), 'utf8')).map((m: any) => ({ ...m, columns: (m.columns || []).map((c: any) => ({ heading: c.heading, links: links(c.links) })) }))
await seedGlobal('navigation', (d) => !d.items?.length, {
 items: MENU,
  footer: [
    { title: 'Magazine', links: [['About Us', '/about-us/'], ['Our Authors', '/our-authors/'], ['All articles', '/latest/'], ['Podcast', '/podcast/'], ['Events', '/events/']].map(([label, href]) => ({ label, href })) },
    { title: 'Work with us', links: [['Advertise With Us', '/advertise-with-us/'], ['Contact Us', '/contact-us/'], ['Subscribe', '/subscription/'], ['Resources', '/resources/']].map(([label, href]) => ({ label, href })) },
  ],
})
await seedGlobal('site-settings', (d) => !d.social?.linkedin, {
  siteName: 'Black Business Magazine',
  tagline: 'Stories, insights and resources for Black entrepreneurs across Canada',
  homeTitle: 'Black Business Magazine – Stories and resources for Black entrepreneurs in Canada',
  group: 'CanadianSME Media Group',
  email: 'info@blackbusinessmagazine.ca',
  social: {
    facebook: 'https://www.facebook.com/people/Black-Business-Magazine-Canada/61586410600642/',
    instagram: 'https://www.instagram.com/blackbusinessmagazinecanada/',
    linkedin: 'https://www.linkedin.com/company/canadiansme-black-business-magazine/',
  },
  newsletterTitle: 'Get the newsletter',
  newsletterText: 'Stories, funding news and events for Black entrepreneurs.',
})
await seedGlobal('homepage', (d) => !d.explore?.length, {
  heroKicker: 'PEOPLE | BUSINESS | OPPORTUNITY',
  interviewsCategory: cat('Email Interview'),
  picksTabs: [['Black Entrepreneurs', 'Black Entrepreneurs'], ['Women', 'Business Woman of the Month'], ['Black Businesses', 'Black Businesses'], ['Business Growth', 'Business Growth'], ['Tech', 'Tech'], ['Latest News', 'Latest News'], ['Podcast', 'Podcast']].map(([label, c]) => ({ label, category: cat(c) })),
  topicBlocks: [cat('Black Entrepreneurs'), cat('Business Woman of the Month')],
  explore: [
    ['Email Interview', 'Conversations with the owners, founders and leaders shaping Black business in Canada.'],
    ['Black Entrepreneurs', 'Stories, guides and policy that matter to Black founders.'],
    ['Business Woman of the Month', 'Our monthly profile of a Black woman leading in business.'],
    ['Latest News', 'News, appointments and announcements from across Canada.'],
    ['Black Businesses', 'Growing, scaling and running a Black-owned business.'],
    ['Business Growth', 'Strategy, leadership and scaling for growing companies.'],
    ['Tech', 'Black founders building in AI, SaaS, fintech and deep tech.'],
    ['Podcast', 'Episodes of the Black Business Podcast.'],
  ].map(([c, text]) => ({ category: cat(c), text })),
  magazinePoints: [
    { bold: 'Founder interviews', text: 'with Black entrepreneurs and business leaders' },
    { bold: 'Practical advice', text: 'on funding, growth, procurement and technology' },
    { bold: 'Free to read', text: 'online or in the digital edition' },
  ],
  podcastCategory: cat('Podcast'),
})
await seedGlobal('advertise-page', (d) => !d.title, {
  description: 'Reach Black entrepreneurs, business owners and leaders across Canada with full-page ads, web banners, eBlasts, sponsored articles and sponsored podcasts.',
  kicker: 'For marketing managers, marketing directors and CEOs',
  title: 'Advertise With Us',
  intro: 'Black Business Magazine puts your brand in front of Black entrepreneurs, founders, business owners and community leaders across Canada. We are part of CanadianSME Media Group, so one conversation can reach readers across our whole family of business magazines.',
  whyTitle: 'Why brands work with us',
  why: [
    { title: 'A focused audience', text: 'Our readers are building and growing businesses. They come to us for funding news, growth advice and founder stories, so they are ready to hear about products and services that help them.' },
    { title: 'Trusted content', text: 'Your message sits next to interviews, profiles and practical guides that readers trust. That trust carries over to the brands we feature.' },
    { title: 'One partner, many channels', text: 'Print-style magazine pages, the website, email and podcasts. Mix them into one campaign with one point of contact and one report.' },
  ],
  waysTitle: 'Ways to advertise',
  ways: [
    { title: 'Full-page ads', text: 'A full page in the digital magazine. Ideal for brand awareness and launches, with a clickable link to your website.', best: 'brand campaigns, product launches' },
    { title: 'Web banners', text: 'Display banners on our homepage and article pages, including the top leaderboard (728×90) and in-article spots. Sold by week or month.', best: 'steady visibility, website traffic' },
    { title: 'eBlasts', text: 'A dedicated email sent to our subscriber list with your message, images and call to action. You approve it before it goes out.', best: 'events, offers, sign-ups' },
    { title: 'Sponsored articles', text: 'A story written with our editorial team or supplied by you, published on the site, shared on social media and kept online so it keeps working in search.', best: 'thought leadership, explaining a service' },
    { title: 'Sponsored podcasts', text: 'Sponsor an episode or a series of the Black Business Podcast, or feature your leader as a guest in a conversation about business growth.', best: 'leadership profile, deeper storytelling' },
    { title: 'Custom packages', text: 'Combine any of the above, across one or more CanadianSME Media Group magazines, for a campaign built around your goals and budget.', best: 'annual partners, multi-market reach' },
  ],
  stepsTitle: 'How it works',
  steps: ['Tell us your goal, audience and budget.', 'We send a media kit and a proposal with dates and rates.', 'You approve the plan and send your materials, or we create them with you.', 'Your campaign goes live, and we send you a results report.'].map((text) => ({ text })),
  rates: 'Contact us for rates.',
  ctaTitle: "Let's plan your campaign",
  ctaEmails: 'sk@canadiansme.ca\nraoof@canadiansme.ca',
  ctaPhone: '+1 437 778 4446',
})

const total = async (c: any) => (await payload.count({ collection: c, overrideAccess: true })).totalDocs
console.log(`done: ${await total('posts')} articles, ${await total('media')} pictures, ${await total('pages')} pages`)
if (errors.length) console.error(`${errors.length} problem(s):\n${errors.join('\n')}`)
process.exit(errors.length ? 1 : 0)
