/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { publicMarketingPages } from '@/lib/public-marketing-pages'
import { MetadataRoute } from 'next'
import { getPublishedBlogSlugs } from '@/lib/blog-actions'
import { ALL_ARTICLES } from '@/app/(marketing)/docs/content'

// Regenerate so newly published posts appear without a redeploy.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.forke.space'
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = publicMarketingPages.map(
    ({ path, priority, changeFrequency }) => ({
      url: `${baseUrl}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })
  )

  // Every docs article, keyed by its slug.
  const docsEntries: MetadataRoute.Sitemap = ALL_ARTICLES.map((a) => ({
    url: `${baseUrl}/docs/${a.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  // Append every published blog post, keyed by its title-derived slug.
  let postEntries: MetadataRoute.Sitemap = []
  try {
    const posts = await getPublishedBlogSlugs()
    postEntries = posts.map((p) => ({
      url: `${baseUrl}/blogs/${p.slug}`,
      lastModified: p.updatedAt ?? p.publishedAt ?? now,
      changeFrequency: 'weekly',
      priority: 0.6,
    }))
  } catch {
    // If the DB is briefly unreachable, still return the static sitemap.
  }

  // Paginated feeds (/blogs?page=2, /changelog?page=2) are left out on purpose: they point Google at /blogs and
  // /changelog as their canonical address, so listing them only earns "alternate page" warnings.
  return [...staticEntries, ...docsEntries, ...postEntries]
}
