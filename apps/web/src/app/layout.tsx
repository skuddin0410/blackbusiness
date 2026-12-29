import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { preconnect } from 'react-dom'

import { Footer, Header, NewsletterBar } from '@/components/chrome'
import { Icons } from '@/components/Icons'
import { getChrome } from '@/lib/cms'
import { ld, NOINDEX, SITE_NAME, SITE_URL } from '@/lib/seo'

import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import './site.css'
import './extra.css'
import './brand.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s – ${SITE_NAME}` },
  robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large' },
  icons: { icon: '/assets/favicon.png', apple: '/assets/favicon.png' },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.split(',').map((v) => v.trim()) } } : {}),
}
export const viewport: Viewport = { themeColor: '#060A17', width: 'device-width', initialScale: 1 }

const GA_ID = (process.env.GA_ID || '').trim()
const PIXEL_ID = (process.env.META_PIXEL_ID || '').trim()

export default async function RootLayout({ children }: { children: ReactNode }) {
  const c = await getChrome()
  // Pictures come from Supabase: open that connection before the page asks for the first one.
  for (const u of new Set([c.ads.banner.img?.src, c.ads.sidebar.img?.src, c.issue.cover, process.env.SUPABASE_URL].flatMap((x) => (x?.startsWith('https://') ? [new URL(x).origin] : [])))) preconnect(u)
  const org = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/assets/logo.png`, sameAs: Object.values(c.social).filter(Boolean) },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, inLanguage: 'en-CA', publisher: { '@id': `${SITE_URL}/#organization` }, potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search/?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ],
  }
  return (
    <html lang="en-CA">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={ld(org)} />
        <Icons />
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header c={c} />
        <main id="content">
          {children}
          <NewsletterBar c={c} />
        </main>
        <Footer c={c} />
        {!NOINDEX && GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});`}</Script>
          </>
        ) : null}
        {!NOINDEX && PIXEL_ID ? (
          <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(PIXEL_ID)});fbq('track','PageView');`}</Script>
        ) : null}
      </body>
    </html>
  )
}
