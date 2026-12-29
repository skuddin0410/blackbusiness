/* Line icons for mega-menu links. Same set as canadiansme.ca. */
import type { ReactNode } from 'react'

const P: Record<string, ReactNode> = {
  growth: (
    <>
      <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
    </>
  ),
  rocket: (
    <>
      <path d="M5 15c-1.5 1.5-2 4-2 6 2 0 4.5-.5 6-2M14 4c3-1 6-1 6-1s0 3-1 6l-6 6-5-5zM9 10H5l3-3h4M14 15v4l3-3v-4" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </>
  ),
  pin: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" />
    </>
  ),
  brain: (
    <>
      <path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3V4z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
    </>
  ),
  screen: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  dollar: (
    <>
      <path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3 4.5 1.4 4.5 3.2-2 3.3-4.5 3.3-4.5-1.3-4.5-3" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3 3 0 010 5.6M18 14.4c1.8.8 3 2.7 3 4.8" />
    </>
  ),
  book: (
    <>
      <path d="M3 5.5C5.5 4.3 8.5 4.3 12 6c3.5-1.7 6.5-1.7 9-.5V19c-2.5-1.2-5.5-1.2-9 .5-3.5-1.7-6.5-1.7-9-.5zM12 6v13.5" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  star: (
    <>
      <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
    </>
  ),
  landmark: (
    <>
      <path d="M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="7" rx="6" ry="3" /><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 12v5c0 1.7 2.7 3 6 3 1.3 0 2.5-.2 3.5-.5" /><circle cx="17" cy="16" r="4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
    </>
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="6" /><path d="M8.5 14 7 22l5-3 5 3-1.5-8" />
    </>
  ),
  wrench: (
    <>
      <path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6" />
    </>
  ),
  map: (
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" />
    </>
  ),
  truck: (
    <>
      <path d="M2 6h12v10H2zM14 9h4l3 3v4h-7" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" />
    </>
  ),
  pen: (
    <>
      <path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 10v4h3l7 4V6L6 10zM16 9a4 4 0 010 6M19 7a7 7 0 010 10" />
    </>
  ),
  news: (
    <>
      <rect x="3" y="4" width="15" height="16" rx="2" /><path d="M18 8h3v10a2 2 0 01-2 2M7 8h7M7 12h7M7 16h4" />
    </>
  ),
  heart: (
    <>
      <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
    </>
  ),
  steps: (
    <>
      <path d="M4 6.5l1.5 1.5L8.5 5M4 12.5l1.5 1.5 3-3M4 18.5l1.5 1.5 3-3" />
      <path d="M12 6.5h8M12 12.5h8M12 18.5h8" />
    </>
  ),
}

/** An icon for a menu link, picked from its label (CMS menus carry no icon per link). */
const LINK_ICONS: [RegExp, string][] = [
  [/how[- ]to/i, 'steps'],
  [/interview/i, 'pen'],
  [/podcast|listen/i, 'mic'],
  [/contract|procure|tender/i, 'pen'],
  [/program|organi[sz]ation/i, 'landmark'],
  [/invest|capital/i, 'growth'],
  [/entrepreneurs$|author/i, 'people'],
  [/entrepreneurship|startup/i, 'rocket'],
  [/artificial/i, 'brain'],
  [/innovat/i, 'star'],
  [/owned|business(es)?$/i, 'bag'],
  [/subscri/i, 'mail'],
  [/econom|policy|government/i, 'landmark'],
  [/bank|financ/i, 'dollar'],
  [/fund|grant|offer/i, 'coins'],
  [/trade|tariff|export/i, 'globe'],
  [/tech|\bai\b|digital/i, 'cpu'],
  [/workplace|\bhr\b|people|team/i, 'people'],
  [/retail|consumer|shop/i, 'bag'],
  [/award|appointment|winner/i, 'award'],
  [/tool|calculator/i, 'wrench'],
  [/guide|template|resource/i, 'file'],
  [/magazine|issue/i, 'book'],
  [/event|summit|calendar/i, 'calendar'],
  [/province|territor|region/i, 'map'],
  [/ups|shipping|deliver/i, 'truck'],
  [/woman|women/i, 'star'],
  [/contributor|write|author/i, 'pen'],
  [/contact|email/i, 'mail'],
  [/advertis|media kit|partner/i, 'megaphone'],
  [/podcast|listen/i, 'mic'],
  [/news|latest|stories|article/i, 'news'],
  [/about|mission|story/i, 'info'],
  [/health|wellbeing|wellness/i, 'heart'],
  [/startup|start/i, 'rocket'],
  [/growth|grow|scale/i, 'growth'],
  [/security|cyber|legal|compliance/i, 'shield'],
]
export const linkIcon = (label?: string) => (LINK_ICONS.find(([re]) => re.test(label || '')) || [null, 'compass'])[1]

export default function MegaIcon({ name }: { name?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {P[name || ''] || P.compass}
    </svg>
  )
}
