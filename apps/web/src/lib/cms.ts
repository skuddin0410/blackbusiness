import 'server-only'

import type { AdvertiseData, ChromeData, DirectoryData, EventsData, HomeData, ListData, ListKind, PageData, PostData, Resolved, SitemapEntry, MagazineData, MagazineIssueData } from '@blackbusiness/shared'
import { cache } from 'react'

/**
 * Everything the website shows comes from the CMS's /api/site/* endpoints (apps/cms/src/site).
 * Pages are rendered on request and kept by the CDN for ~30 s (next.config.ts), so a publish in the
 * CMS shows on the site within about a minute.
 */
export const cmsUrl = () => (process.env.CMS_URL || 'http://localhost:3000').replace(/\/$/, '')

export class CmsNotFound extends Error {}

/** The CMS can take a few seconds to wake up after a quiet period, so a failed call is tried again. */
async function site<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${cmsUrl()}/api/site/${path}`)
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  let last: unknown
  for (const wait of [0, 400, 1200]) {
    if (wait) await new Promise((r) => setTimeout(r, wait))
    try {
      const res = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(8_000) })
      if (res.status === 404) throw new CmsNotFound(url.pathname)
      if (!res.ok) throw new Error(`CMS ${res.status} for ${url.pathname}`)
      return (await res.json()) as T
    } catch (e) {
      if (e instanceof CmsNotFound) throw e
      last = e
    }
  }
  throw last
}

async function maybe<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p
  } catch (e) {
    if (e instanceof CmsNotFound) return null
    throw e
  }
}

/** Header, footer and sidebar: the same on every page, so remembered for 30 s. */
let chrome: { at: number; p: Promise<ChromeData> } | null = null
export const getChrome = (): Promise<ChromeData> => {
  if (chrome && Date.now() - chrome.at < 30_000) return chrome.p
  const p = site<ChromeData>('chrome')
  chrome = { at: Date.now(), p }
  p.catch(() => {
    if (chrome?.p === p) chrome = null
  })
  return p
}
export const getHome = cache(() => site<HomeData>('home'))
export const getPost = cache((slug: string) => maybe(site<PostData>('post', { slug })))
export const getPage = cache((slug: string) => maybe(site<PageData>('page', { slug })))
export const getDirectory = cache((slug: string) => maybe(site<DirectoryData>('directory', { slug })))
export const getList = cache((kind: ListKind, slug: string, page: number, q?: string) => maybe(site<ListData>('list', { kind, slug, page, q })))
export const getEvents = cache(() => site<EventsData>('events'))
export const getAdvertise = cache(() => site<AdvertiseData>('advertise'))
export const getMagazine = cache(() => site<MagazineData>('magazine'))
export const getIssue = cache((slug: string) => maybe(site<MagazineIssueData>('magazine-issue', { slug })))
export const getUpload = (path: string) => maybe(site<{ url: string }>('upload', { path }))
export const resolve = cache((slug: string) => site<Resolved>('resolve', { slug, path: `/${slug}/` }))
export const getSitemap = () => site<{ entries: SitemapEntry[] }>('sitemap')
