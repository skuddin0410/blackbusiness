/**
 * The data contract between the CMS (/api/site/*) and the website. Both apps import these types, so a
 * change on one side that breaks the other fails type-checking.
 */
export type Seo = { title: string; description: string; canonical: string; noIndex: boolean; image: string }
export type Img = { src: string; alt: string; w?: number; h?: number }
export type Link = { label: string; href: string }

/** One entry of the main menu. With columns it opens a full-width panel; `feature` is the picture card on its right. */
export type MenuFeature = { kind: 'pick' | 'newest' | 'issue'; href: string; title: string; text: string; img: Img | null }
export type MenuItem = Link & { columns: { heading: string; links: Link[] }[]; feature: MenuFeature | null }

/** An article as it appears in lists, grids and sidebars. */
export type Card = {
  id: number | string
  href: string
  title: string
  excerpt: string
  /** "Dec 5, 2026" */ date: string
  iso: string
  /** first category */ cat: string
  /** every category name */ cats: string[]
  author: string
  minutes: number
  img: Img | null
  /** Podcast articles: the address of the episode's audio player. */
  player?: string
}

export type Ad = { img: Img | null; href: string; alt: string }
export type Topic = { name: string; href: string; count: number }
/** Newest issue on read.canadiansme.ca (or the one pinned in Site settings). */
export type Issue = { url: string; embed: string; month: string; cover: string; title: string }

/** Header, footer, sidebar and newsletter texts, on every page. */
export type ChromeData = {
  siteName: string
  tagline: string
  group: string
  email: string
  logo: Img | null
  menu: MenuItem[]
  footer: { title: string; links: Link[] }[]
  social: { facebook: string; instagram: string; linkedin: string; x: string }
  newsletter: { title: string; text: string }
  topics: Topic[]
  ads: { sidebar: Ad; banner: Ad }
  issue: Issue
}

export type HomeTopicBlock = { name: string; href: string; posts: Card[] }
export type HomeExplore = { name: string; href: string; text: string; count: number; latest: { title: string; img: Img | null } | null }
export type HomeData = {
  seo: Seo
  hero: { kicker: string; before: string; highlight: string; after: string; text: string; post: Card | null }
  ticker: Card[]
  interviews: { eyebrow: string; title: string; posts: Card[]; href: string }
  picks: { eyebrow: string; title: string; text: string; tabs: { label: string; href: string; posts: Card[] }[] }
  topicBlocks: HomeTopicBlock[]
  band: { title: string; text: string; tag: string; note: string }
  magazine: { tag: string; title: string; text: string; points: { bold: string; text: string }[] }
  explore: { eyebrow: string; title: string; text: string; items: HomeExplore[] }
  podcast: Card | null
  events: EventItem[]
  advertise: { title: string; text: string; button: string }
}

export type AuthorInfo = { name: string; slug: string; href: string; bio: string; jobTitle: string; avatar: Img | null }
export type PostData = {
  seo: Seo
  post: {
    id: number | string
    slug: string
    title: string
    html: string
    /** Shown above the text only when the text does not already start with it. */
    lead: string
    excerpt: string
    date: string
    iso: string
    modifiedIso: string
    minutes: number
    cats: { name: string; href: string }[]
    tags: { name: string; href: string }[]
    img: Img | null
    imgCaption: string
    audio: string
    /** Podcast articles: the address of the episode's audio player (taken out of the text). */
    player: string
    author: AuthorInfo | null
    /** What the author did: "Interview by", "Words by" or "" for podcast episodes. */
    credit: string
  }
  related: Card[]
}

export type ListKind = 'category' | 'tag' | 'author' | 'search' | 'latest'
export type ListData = {
  seo: Seo
  kind: ListKind
  kicker: string
  title: string
  description: string
  posts: Card[]
  page: number
  totalPages: number
  total: number
  basePath: string
}

/** An issue in the magazine archive (/magazine/). `url` is its page on this website. */
export type RecentIssue = { slug: string; month: string; number: number; url: string; cover: string; paragraphs: string[]; pages: number }
export type MagazineData = { issues: RecentIssue[] }
/** One issue's page. `embed` is the reader's address for an iframe, `reader` the same issue on read.canadiansme.ca. */
export type MagazineIssueData = { issue: RecentIssue & { embed: string; reader: string }; newer: RecentIssue | null; older: RecentIssue | null }

type Bg = 'white' | 'light'
/** One designed band of a page (see apps/cms/src/fields/pageBlocks.ts). Paragraph text may hold **bold**. */
export type PageBlock =
  | { type: 'textImage'; kicker: string; title: string; paragraphs: string[]; images: Img[]; imageSide: 'left' | 'right'; background: Bg; buttonLabel: string; buttonHref: string }
  | { type: 'iconList'; kicker: string; title: string; img: Img | null; imageSide: 'left' | 'right'; background: Bg; items: { title: string; text: string }[] }
  | { type: 'magazine'; kicker: string; title: string; paragraphs: string[]; issue: Issue }
  | { type: 'postGrid'; kicker: string; title: string; posts: Card[]; buttonLabel: string; buttonHref: string; background: Bg }
  | { type: 'videoGrid'; kicker: string; title: string; videos: { id: string; title: string }[]; buttonLabel: string; buttonHref: string; background: Bg }
  | { type: 'authors'; kicker: string; title: string; people: (AuthorInfo & { count: number })[] }
  | { type: 'subscribe'; kicker: string; title: string; paragraphs: string[] }
  | { type: 'contact'; title: string; formTitle: string; lines: { label: string; value: string }[] }

export type PageData = { seo: Seo; page: { slug: string; title: string; html: string; img: Img | null; blocks: PageBlock[] } }

export type DirectoryData = {
  seo: Seo
  page: { slug: string; title: string; intro: string }
  items: { name: string; logo: Img | null; paragraphs: string[]; url: string; button: string }[]
}

export type EventItem = { id: number | string; title: string; date: string; iso: string; city: string; paragraphs: string[]; link: string; img: Img | null; past: boolean }
export type EventsData = { upcoming: EventItem[]; past: EventItem[] }

export type AdvertiseData = {
  seo: Seo
  kicker: string
  title: string
  intro: string
  whyTitle: string
  why: { title: string; text: string }[]
  audience: { value: string; label: string }[]
  waysTitle: string
  ways: { title: string; text: string; best: string }[]
  stepsTitle: string
  steps: string[]
  rates: string
  ctaTitle: string
  ctaEmails: string[]
  ctaPhone: string
  mediaKitUrl: string
}

export type SitemapEntry = { loc: string; lastmod?: string }

/** Answer of /api/site/resolve: what a top-level /<slug>/ address is. */
export type Resolved =
  | { type: 'post'; slug: string }
  | { type: 'page'; slug: string }
  | { type: 'directory'; slug: string }
  | { type: 'redirect'; to: string; permanent: boolean }
  | { type: 'none' }

/** Website forms. They all land in the CMS Inbox. */
export const FORM_TYPES = ['newsletter', 'contact', 'advertise'] as const
export type FormType = (typeof FORM_TYPES)[number]
