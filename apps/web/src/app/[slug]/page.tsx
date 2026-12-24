import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { Article, Directory, Page } from '@/components/views'
import { getChrome, getDirectory, getPage, getPost, resolve } from '@/lib/cms'
import { meta } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }
const slugOf = async (p: Props) => decodeURIComponent((await p.params).slug).toLowerCase()

/** Every top-level address, as on WordPress: articles, pages and the Resources page. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const slug = await slugOf(props)
  const path = `/${slug}/`
  const r = await resolve(slug)
  if (r.type === 'post') {
    const d = await getPost(slug)
    if (d) return meta(d.seo, path, { type: 'article', published: d.post.iso, modified: d.post.modifiedIso })
  }
  const d = r.type === 'page' ? await getPage(slug) : r.type === 'directory' ? await getDirectory(slug) : null
  return d ? meta(d.seo, path) : {}
}

export default async function SlugPage(props: Props) {
  const slug = await slugOf(props)
  const r = await resolve(slug)
  if (r.type === 'redirect') {
    if (r.permanent) permanentRedirect(r.to)
    redirect(r.to)
  }
  if (r.type === 'post') {
    const [d, c] = await Promise.all([getPost(slug), getChrome()])
    if (d) return <Article d={d} c={c} />
  }
  if (r.type === 'page') {
    const d = await getPage(slug)
    if (d) return <Page d={d} />
  }
  if (r.type === 'directory') {
    const d = await getDirectory(slug)
    if (d) return <Directory d={d} />
  }
  notFound()
}
