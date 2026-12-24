import type { ListKind } from '@blackbusiness/shared'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { List } from '@/components/views'
import { getList } from './cms'
import { meta } from './seo'

/** ['page', '3'] → 3; [] → 1; anything else is not a page of this list. */
export const pageOf = (rest: string[] | undefined): number => {
  if (!rest?.length) return 1
  return rest.length === 2 && rest[0] === 'page' && /^[1-9]\d{0,3}$/.test(rest[1]) ? Number(rest[1]) : 0
}
export async function listMeta(kind: ListKind, slug: string, page: number): Promise<Metadata> {
  const d = page ? await getList(kind, slug, page) : null
  return d ? meta(d.seo, d.basePath) : {}
}
export async function ListPage({ kind, slug, page }: { kind: ListKind; slug: string; page: number }) {
  const d = page ? await getList(kind, slug, page) : null
  if (!d) notFound()
  return <List d={d} />
}
