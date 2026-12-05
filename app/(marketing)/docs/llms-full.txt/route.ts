/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { ALL_ARTICLES, getArticleMarkdown, getDocsIndexMarkdown } from '../content'

export const dynamic = 'force-static'

export function GET() {
  return new Response([getDocsIndexMarkdown(), ...ALL_ARTICLES.map(({ slug }) => getArticleMarkdown(slug))].join('\n---\n\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
