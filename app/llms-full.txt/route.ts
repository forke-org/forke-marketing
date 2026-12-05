/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

import { getPublishedCorpus } from '@/lib/published-corpus'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return new Response(await getPublishedCorpus(), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
      },
    })
  } catch {
    return new Response('Published content is temporarily unavailable.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
