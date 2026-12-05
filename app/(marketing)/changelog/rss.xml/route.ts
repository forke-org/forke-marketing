/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { getPublishedChangelogs } from '@/lib/actions/changelog-actions'
import { escapeXml } from '@/lib/rss'

export const dynamic = 'force-dynamic'

const CHANGELOG = 'https://www.forke.space/changelog'

export async function GET() {
  try {
    const entries = await getPublishedChangelogs({ strict: true })
    const items = entries.map((entry) => {
      const url = CHANGELOG + '#' + encodeURIComponent(entry.slug)
      const body = [
        entry.description,
        entry.improvements.length ? ['Improvements', ...entry.improvements.map((item) => '- ' + item)].join('\n') : '',
        entry.fixes.length ? ['Fixes', ...entry.fixes.map((item) => '- ' + item)].join('\n') : '',
      ].filter(Boolean).join('\n\n')
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(entry.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(body)}</description>
    </item>`
    }).join('\n')
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Forke Changelog</title>
    <link>${CHANGELOG}</link>
    <description>Product updates, improvements, and fixes from Forke.</description>
    <language>en</language>
    <atom:link href="${CHANGELOG}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`, { headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
    } })
  } catch {
    return new Response('Published changelog is temporarily unavailable.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
