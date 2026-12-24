import { PageHead } from '@/components/views'
import { simpleMeta } from '@/lib/seo'

export const metadata = simpleMeta('Thank you', '/thank-you/', '', true)
export default function Thanks() {
  return (
    <PageHead title="Thank you">
      <p>
        Thanks! You&rsquo;re on the list. <a href="/" style={{ textDecoration: 'underline' }}>Back to the homepage</a>.
      </p>
    </PageHead>
  )
}
