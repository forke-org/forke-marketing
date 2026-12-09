/**
 * @fileoverview Forke Platform - Published Forke content
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 */

import TurndownService from 'turndown'
import { getPublishedBlogCorpus } from '@/lib/blog-actions'
import { getPublishedChangelogs } from '@/lib/actions/changelog-actions'
import { ALL_ITEMS } from '@/lib/docs/nav'
import { getPage } from '@/lib/docs/load'

export async function getPublishedCorpus() {
  const published = await Promise.all([getPublishedBlogCorpus(), getPublishedChangelogs({ strict: true })])
  const [blogs, changelogs] = published
  const markdown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' })
  markdown.remove(['script', 'style', 'iframe'])
  markdown.keep(['table'])

  const blogSection = blogs
    .map((b) => {
      const date = b.publishedAt ? new Date(b.publishedAt).toISOString().split('T')[0] : ''
      return `### ${b.title}
- URL: https://www.forke.space/blogs/${b.slug}
- Type: published blog
- Author: ${b.authorName || 'The Forke Team'}
- Published: ${date}

${markdown.turndown(b.contentHtml ?? '')}
`
    })
    .join('\n')

  const changelogSection = changelogs.map((entry) => {
    const improvements = entry.improvements.length
      ? '\n#### Improvements\n' + entry.improvements.map((item) => '- ' + item).join('\n')
      : ''
    const fixes = entry.fixes.length
      ? '\n#### Fixes\n' + entry.fixes.map((item) => '- ' + item).join('\n')
      : ''
    return `### ${entry.title}
- URL: https://www.forke.space/changelog#${entry.slug}
- Type: published changelog
- Published: ${entry.publishedAt.slice(0, 10)}
- Updated: ${entry.updatedAt.slice(0, 10)}

${entry.description}
${improvements}
${fixes}
`
  }).join('\n---\n\n')

  const docsSection = ALL_ITEMS
    .map((item) => {
      const page = getPage(item.path)
      if (!page) return null
      return `### ${page.meta.title || item.title}
- URL: https://www.forke.space/docs/${item.path}
- Section: ${item.group}
- Description: ${page.meta.description ?? ''}

${page.source.trim()}
`
    })
    .filter(Boolean)
    .join('\n---\n\n')

  const content = `# Forke Platform: Full Documentation for LLMs (forke.space)

> Forke is a developer-only micro-task and bounty marketplace. Engineers claim bite-sized coding tasks (30 minutes to 4 hours), ship real code via Git pull requests, level up their engineering tier, and receive instant UPI payouts upon approval.

Canonical Website: https://www.forke.space/
Organization: Forke Inc.

---

## 1. Platform Overview & Philosophy

Forke eliminates traditional freelancing friction: no bidding wars, no hourly tracking, no bloated proposals. Instead, engineering work is broken down into scoped, discrete micro-tasks (30 minutes to 4 hours) with transparent requirements and upfront escrow guarantees.

### Key Pillars:
1. **Developer Autonomy**: Engineers claim tasks that match their skill level and interest from a level-gated feed.
2. **Upfront Escrow Guarantee**: Bounties are funded before any work begins, ensuring zero risk of unpaid contributions.
3. **Automated Review & GitHub Integration**: All code submissions occur via GitHub pull requests in isolated branches against the target project repository.
4. **Verified Reputation**: Developers build GitHub-backed track records with verifiable commits and earned XP levels.
5. **Instant UPI Payouts**: The moment a pull request is approved and merged upstream, the bounty is released directly to the engineer.

---

## 2. Developer Progression & Levels

Developers climb 25 levels in 5 tiers by earning XP from approved submissions, code quality and consistency. A task only appears in a developer's feed when they pass all three gates: level, skill tier and trust score. Every level, its XP threshold and its unlocks are listed at https://www.forke.space/levels.

---

## 3. Core Technical Documentation

${docsSection}

---

## 4. Engineering Articles & Thought Leadership

${blogSection}

---

## 5. Published Changelog

${changelogSection}

---

## 6. Official Endpoints & Feeds

- Homepage: https://www.forke.space/
- What is Forke: https://www.forke.space/whats-forke
- Levels: https://www.forke.space/levels
- Engineering Blogs: https://www.forke.space/blogs
- RSS Feed: https://www.forke.space/feed.xml
- Sitemap: https://www.forke.space/sitemap.xml
- Compact LLM Index: https://www.forke.space/llms.txt
`

  return content
}
