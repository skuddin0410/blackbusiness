import { PageHead } from '@/components/views'

export const metadata = { title: 'Page not found', robots: { index: false } }
export default function NotFound() {
  return (
    <PageHead title="Page not found">
      <p style={{ fontSize: 18 }}>
        Sorry, we couldn&rsquo;t find that page. Try the <a href="/search/" style={{ textDecoration: 'underline' }}>search</a> or go to the <a href="/" style={{ textDecoration: 'underline' }}>homepage</a>.
      </p>
    </PageHead>
  )
}
