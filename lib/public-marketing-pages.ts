/** Copyright (c) 2026 Forke Inc. (https://www.forke.space/) */

// Only public, indexable marketing & legal pages belong here.
// Individual user profiles (/<username>) and authenticated app pages are
// intentionally excluded from the sitemap.
export const publicMarketingPages: {
  path: string
  priority: number
  changeFrequency: 'daily' | 'weekly' | 'monthly'
}[] = [
  { path: '', priority: 1.0, changeFrequency: 'daily' },
  { path: '/whats-forke', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/forke-mail', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/docs', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/levels', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/blogs', priority: 0.8, changeFrequency: 'daily' },
  { path: '/changelog', priority: 0.9, changeFrequency: 'daily' },
  { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/refund', priority: 0.3, changeFrequency: 'monthly' },
]

