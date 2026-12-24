'use client'

/** Shown when the CMS can't be reached for a moment. */
export default function ErrorPage() {
  return (
    <div className="wrap pghead">
      <h1>One moment, please</h1>
      <p style={{ fontSize: 18 }}>This page is taking longer than usual to load.</p>
      <button className="btn" type="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  )
}
