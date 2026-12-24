import { listMeta, ListPage } from '@/lib/listPage'

type Props = { params: Promise<{ path: string[] }> }
/** /category/<slug>/, /category/<parent>/<slug>/ and /category/<slug>/page/2/ */
const parse = async ({ params }: Props) => {
  const path = [...(await params).path]
  let page = 1
  if (path.length > 2 && path[path.length - 2] === 'page' && /^[1-9]\d{0,3}$/.test(path[path.length - 1])) {
    page = Number(path.pop())
    path.pop()
  }
  return { slug: path[path.length - 1], page }
}
export const generateMetadata = async (props: Props) => {
  const { slug, page } = await parse(props)
  return listMeta('category', slug, page)
}
export default async function Page(props: Props) {
  return <ListPage kind="category" {...await parse(props)} />
}
