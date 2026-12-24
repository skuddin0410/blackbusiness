import type { Seo } from '@blackbusiness/shared'
import type { Metadata } from 'next'

export const SITE_URL = (process.env.SITE_URL || 'https://blackbusinessmagazine.ca').replace(/\/$/, '')
export const NOINDEX = process.env.SITE_NOINDEX === 'true'
export const SITE_NAME = 'Black Business Magazine'
export const DEFAULT_IMAGE = '/assets/og-default.jpg'

export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`)

/** The CMS builds canonicals with its own idea of the site address; always use this site's address. */
const canonicalOf = (seo: Seo, path: string) => {
  try {
    const u = new URL(seo.canonical)
    return /(^|\.)blackbusinessmagazine\.ca$/.test(u.hostname) || u.hostname === 'localhost' ? absolute(u.pathname) : seo.canonical
  } catch {
    return absolute(path)
  }
}

/** Page metadata. Titles as before: "<Title> – Black Business Magazine". */
export function meta(seo: Seo, path: string, opts: { type?: 'website' | 'article'; published?: string; modified?: string; plainTitle?: boolean } = {}): Metadata {
  const url = canonicalOf(seo, path)
  const image = seo.image || absolute(DEFAULT_IMAGE)
  return {
    title: { absolute: opts.plainTitle ? seo.title : `${seo.title} – ${SITE_NAME}` },
    description: seo.description || undefined,
    alternates: { canonical: url, types: { 'application/rss+xml': `${SITE_URL}/feed/` } },
    robots: NOINDEX || seo.noIndex ? { index: false, follow: !NOINDEX } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: opts.type || 'website',
      url,
      title: seo.title,
      description: seo.description || undefined,
      siteName: SITE_NAME,
      locale: 'en_CA',
      images: [{ url: image }],
      ...(opts.published ? { publishedTime: opts.published } : {}),
      ...(opts.modified ? { modifiedTime: opts.modified } : {}),
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description || undefined, images: [image] },
  }
}

/** Metadata of a page that has no CMS entry of its own. */
export const simpleMeta = (title: string, path: string, description = '', noIndex = false): Metadata => meta({ title, description, canonical: absolute(path), noIndex, image: '' }, path)

/** JSON for a <script type="application/ld+json">, safe against "</script>" in content. */
export const ld = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })
