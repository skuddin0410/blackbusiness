import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const dev = process.env.NODE_ENV === 'development'
const local = (process.env.CMS_URL || '').startsWith('http://localhost')

const csp = [
  "default-src 'self'",
  // Images: any https host (Supabase Storage, the magazine reader's covers, YouTube thumbnails).
  `img-src 'self' data: https:${local || dev ? ' http://localhost:3000' : ''}`,
  "media-src 'self' https:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://connect.facebook.net https://forms.canadiansme.ca`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com https://www.facebook.com",
  'frame-src https://read.canadiansme.ca https://forms.canadiansme.ca https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://open.spotify.com https://player.simplecast.com https://www.podbean.com https://www.buzzsprout.com https://podcasters.spotify.com https://embed.podcasts.apple.com https://www.google.com https://www.linkedin.com https://www.facebook.com https://www.instagram.com',
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(local || dev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
]

/** CDN cache: pages 30 s, then the kept copy is shown while a new one is fetched, and for a day if the CMS is down. */
const PAGE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=300, stale-if-error=86400'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // WordPress addresses end with a slash (/my-article/); keep exactly the same ones.
  trailingSlash: true,
  transpilePackages: ['@blackbusiness/shared'],
  turbopack: { root: path.resolve(dirname, '../..') },
  images: { unoptimized: true },
  async headers() {
    const staging = process.env.SITE_NOINDEX === 'true'
    return [
      { source: '/:path*', headers: staging ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : securityHeaders },
      { source: '/:path((?!api/|_next/|assets/|search|wp-content/|images/).*)', headers: [{ key: 'Cache-Control', value: PAGE_CACHE }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ]
  },
  async redirects() {
    const to = (source: string, destination: string, permanent = true) => ({ source, destination, permanent })
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'www.blackbusinessmagazine.ca' }], destination: 'https://blackbusinessmagazine.ca/:path*', permanent: true },
      { source: '/', has: [{ type: 'query', key: 's', value: '(?<q>.+)' }], destination: '/search/?q=:q', permanent: false },
      // WordPress address shapes Google may still have (same list as the previous _redirects file).
      to('/sitemap_index.xml', '/sitemap.xml'),
      to('/wp-sitemap.xml', '/sitemap.xml'),
      to('/post-sitemap.xml', '/sitemap.xml'),
      to('/page-sitemap.xml', '/sitemap.xml'),
      to('/category-sitemap.xml', '/sitemap.xml'),
      to('/feed/index.xml', '/feed/'),
      to('/test-post-99693b1c-9e6e-4447-a471-57277fcf5d3f-3aa9aa45f3d4a226/', '/'),
      to('/homepage/', '/'),
      to('/home/', '/'),
      to('/comments/feed/', '/feed/'),
      to('/category/:path*/feed/', '/feed/'),
      to('/tag/:slug/feed/', '/feed/'),
      to('/author/:slug/feed/', '/feed/'),
      to('/:slug/feed/', '/:slug/'),
      to('/:slug/amp/', '/:slug/'),
      to('/:slug/embed/', '/:slug/'),
      to('/page/1/', '/latest/'),
      to('/wp-admin/:path*', '/', false),
      to('/wp-login.php', '/', false),
      to('/wp-json/:path*', '/', false),
      to('/xmlrpc.php', '/', false),
    ]
  },
}

export default nextConfig
