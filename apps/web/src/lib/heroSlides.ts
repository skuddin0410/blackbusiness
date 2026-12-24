/**
 * The homepage's cover-story slides, newest issue first. Names, titles and roles are as printed on the
 * issue covers on read.canadiansme.ca; the links are the matching interview here and the issue there.
 */
export type HeroSlide = {
  image: string
  month: string
  issueNo: number
  name: string
  role: string
  /** Headline; the part between asterisks is gold. */
  title: string
  text: string
  story: string
  issue: string
}

const read = (issue: string) => `https://read.canadiansme.ca/read?issue=${issue}`

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/assets/hero/chipo-dube',
    month: 'December',
    issueNo: 11,
    name: 'Chipo Dube',
    role: 'Founder of Khanyisa Communications',
    title: 'Turning Brand Visibility Into *Sustainable Growth*',
    text: 'How Black entrepreneurs can turn online attention into lasting customer relationships, and where to focus a limited marketing budget.',
    story: '/chipo-dube-on-turning-brand-visibility-into-sustainable-growth-for-black-owned-businesses/',
    issue: read('black-business-december-2026'),
  },
  {
    image: '/assets/hero/brandon-gonez',
    month: 'November',
    issueNo: 10,
    name: 'Brandon Gonez',
    role: 'Founder and CEO of Gonez Media',
    title: 'From Newsroom to *Ownership*',
    text: 'How Brandon Gonez is redefining Canadian media: from national television to running his own independent company.',
    story: '/how-brandon-gonez-is-redefining-canadian-media/',
    issue: read('black-business-canadiansme-black-business-magazine-november-2026-dca5'),
  },
]
