import { listMeta, ListPage, pageOf } from '@/lib/listPage'

type Props = { params: Promise<{ n: string }> }
export const generateMetadata = async ({ params }: Props) => listMeta('latest', '', pageOf(['page', (await params).n]))
/** /page/2/ and on: older articles (page 1 is /latest/). */
export default async function Page({ params }: Props) {
  return <ListPage kind="latest" slug="" page={pageOf(['page', (await params).n])} />
}
